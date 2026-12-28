'use server';

import { revalidatePath } from 'next/cache';
import { communityCreateSchema } from '@campuz360/contracts';
import { createClient, getUser, userHasPermission } from '@campuz360/auth/server';

const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function readUuid(formData: FormData, name: string) {
  const value = formData.get(name);
  if (typeof value !== 'string' || !uuidPattern.test(value)) {
    throw new Error(`Invalid ${name}.`);
  }
  return value;
}

async function ensureActiveMembership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  communityId: string,
) {
  const { data: membership, error } = await supabase
    .from('sphere_memberships')
    .select('status')
    .eq('community_id', communityId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error('Could not verify community membership.');
  if (membership?.status !== 'active') {
    throw new Error('An active community membership is required.');
  }
}

async function canModerateCommunity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  communityId: string,
) {
  const { data: membership, error } = await supabase
    .from('sphere_memberships')
    .select('role, status')
    .eq('community_id', communityId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw new Error('Could not verify community permissions.');

  const [hasModeratePermission, hasAdminPermission] = await Promise.all([
    userHasPermission(userId, 'sphere.moderate'),
    userHasPermission(userId, 'sphere.admin'),
  ]);
  return (
    (membership?.role === 'moderator' && membership.status === 'active') ||
    hasModeratePermission ||
    hasAdminPermission
  );
}

export async function createCommunityAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const parsed = communityCreateSchema.safeParse({
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    isPrivate: formData.get('isPrivate') === 'on',
  });
  if (!parsed.success) throw new Error('Please provide valid community details.');
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('sphere_communities')
    .insert({
      name: parsed.data.name,
      description: parsed.data.description,
      is_private: parsed.data.isPrivate,
      created_by: user.id,
    })
    .select('id')
    .single();
  if (error) throw new Error('Could not create the community.');

  const { error: membershipError } = await supabase.from('sphere_memberships').insert({
    community_id: data.id,
    user_id: user.id,
    role: 'moderator',
    status: 'active',
  });
  if (membershipError) throw new Error('Community created, but its moderator membership could not be created.');
  revalidatePath('/sphere');
}

export async function joinCommunityAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const communityId = readUuid(formData, 'communityId');
  const supabase = await createClient();
  const { data: community, error: communityError } = await supabase
    .from('sphere_communities')
    .select('is_private')
    .eq('id', communityId)
    .maybeSingle();
  if (communityError) throw new Error('Could not load the community.');
  if (!community) throw new Error('Community not found.');

  const { data: existingMembership, error: membershipError } = await supabase
    .from('sphere_memberships')
    .select('status')
    .eq('community_id', communityId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (membershipError) throw new Error('Could not check your community membership.');
  if (existingMembership) return;

  const { error } = await supabase.from('sphere_memberships').insert({
    community_id: communityId,
    user_id: user.id,
    role: 'member',
    status: community.is_private ? 'pending' : 'active',
  });
  if (error) throw new Error('Could not join or request to join the community.');
  revalidatePath('/sphere');
  revalidatePath(`/sphere/communities/${communityId}`);
}

export async function decideJoinAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const membershipId = readUuid(formData, 'membershipId');
  const decision = formData.get('decision');
  if (decision !== 'approve' && decision !== 'reject') {
    throw new Error('Invalid join-request decision.');
  }

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from('sphere_memberships')
    .select('community_id, status')
    .eq('id', membershipId)
    .maybeSingle();
  if (requestError) throw new Error('Could not load the join request.');
  if (!request || request.status !== 'pending') {
    throw new Error('Pending join request not found.');
  }
  if (!(await canModerateCommunity(supabase, user.id, request.community_id))) {
    throw new Error('You are not allowed to review this join request.');
  }

  const { data: updatedRequest, error } = await supabase
    .from('sphere_memberships')
    .update({ status: decision === 'approve' ? 'active' : 'rejected' })
    .eq('id', membershipId)
    .eq('community_id', request.community_id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle();
  if (error) throw new Error('Could not update the join request.');
  if (!updatedRequest) throw new Error('The join request was already changed.');
  revalidatePath('/sphere');
  revalidatePath(`/sphere/communities/${request.community_id}`);
}

export async function createPostAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const communityId = readUuid(formData, 'communityId');
  const title = String(formData.get('title') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  if (!title || !body) throw new Error('Post title and body are required.');

  const supabase = await createClient();
  await ensureActiveMembership(supabase, user.id, communityId);
  const { error } = await supabase.from('sphere_posts').insert({
    community_id: communityId,
    author_id: user.id,
    title,
    body,
  });
  if (error) throw new Error('Could not create the post.');

  const { data: members, error: membersError } = await supabase
    .from('sphere_memberships')
    .select('user_id')
    .eq('community_id', communityId)
    .eq('status', 'active');
  if (membersError) throw new Error('Post created, but community members could not be notified.');
  for (const member of members ?? []) {
    const { error: notificationError } = await supabase.rpc('create_notification', {
      p_user_id: member.user_id,
      p_title: 'New community post',
      p_message: title,
      p_link: `/sphere/communities/${communityId}`,
      p_category: 'system',
    });
    if (notificationError) throw new Error('Post created, but a member notification could not be sent.');
  }
  revalidatePath(`/sphere/communities/${communityId}`);
}

export async function commentAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const postId = readUuid(formData, 'postId');
  const body = String(formData.get('body') ?? '').trim();
  if (!body) throw new Error('Comment text is required.');

  const supabase = await createClient();
  const { data: post, error: postError } = await supabase
    .from('sphere_posts')
    .select('community_id')
    .eq('id', postId)
    .maybeSingle();
  if (postError) throw new Error('Could not load the post.');
  if (!post) throw new Error('Post not found or not visible to you.');
  await ensureActiveMembership(supabase, user.id, post.community_id);

  const { error } = await supabase.from('sphere_comments').insert({
    post_id: postId,
    author_id: user.id,
    body,
  });
  if (error) throw new Error('Could not add the comment.');
  revalidatePath(`/sphere/communities/${post.community_id}`);
}

export async function deletePostAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const postId = readUuid(formData, 'postId');
  const communityId = readUuid(formData, 'communityId');
  const supabase = await createClient();
  const { count, error } = await supabase
    .from('sphere_posts')
    .delete({ count: 'exact' })
    .eq('id', postId);
  if (error) throw new Error('Could not delete the post.');
  if (count === 0) throw new Error('Post not found or you are not allowed to delete it.');
  revalidatePath(`/sphere/communities/${communityId}`);
}

export async function reportPostAction(formData: FormData) {
  const user = await getUser();
  if (!user) return;
  const postId = readUuid(formData, 'postId');
  const supabase = await createClient();
  const { error } = await supabase.from('sphere_reports').insert({
    post_id: postId,
    reporter_id: user.id,
    reason: String(formData.get('reason') ?? 'spam'),
  });
  if (error) throw new Error('Could not report the post.');
}
