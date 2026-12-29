'use server';

import { revalidatePath } from 'next/cache';
import { communityCreateSchema } from '@campuz360/contracts';
import { createClient, getActiveUser, getUserPermissions } from '@campuz360/auth/server';
import { campusFail, campusOk, richTextToPlain, sanitizeRichText } from '@campuz360/ui';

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

  const permissions = await getUserPermissions(userId);
  return (
    (membership?.role === 'moderator' && membership.status === 'active') ||
    permissions.includes('sphere.moderate') ||
    permissions.includes('sphere.admin')
  );
}

export async function createCommunityAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');

  const parsed = communityCreateSchema.safeParse({
    name: formData.get('name'),
    description: sanitizeRichText(String(formData.get('description') ?? '')) || undefined,
    isPrivate: formData.get('isPrivate') === 'on',
  });
  if (!parsed.success) return campusFail('Could not create community', 'Add a community name.');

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
  if (error || !data)
    return campusFail('Could not create community', 'Please try again in a moment.');

  const { error: membershipError } = await supabase.from('sphere_memberships').insert({
    community_id: data.id,
    user_id: user.id,
    role: 'moderator',
    status: 'active',
  });
  if (membershipError) {
    return campusFail('Community created, but moderator membership could not be created.');
  }

  revalidatePath('/sphere');
  return campusOk('Community created', { description: parsed.data.name });
}

export async function joinCommunityAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const communityId = readUuid(formData, 'communityId');
  const supabase = await createClient();

  const { data: community, error: communityError } = await supabase
    .from('sphere_communities')
    .select('is_private')
    .eq('id', communityId)
    .maybeSingle();
  if (communityError) throw new Error('Could not load the community.');
  if (!community) return campusFail('Community not found');

  const { data: existingMembership, error: membershipError } = await supabase
    .from('sphere_memberships')
    .select('status')
    .eq('community_id', communityId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (membershipError) throw new Error('Could not check your community membership.');
  if (existingMembership) {
    return campusFail(
      'You already have a community membership',
      'Your current status is shown in the directory.',
    );
  }

  const { error } = await supabase.from('sphere_memberships').insert({
    community_id: communityId,
    user_id: user.id,
    role: 'member',
    status: community.is_private ? 'pending' : 'active',
  });
  if (error) return campusFail('Could not join community');

  revalidatePath('/sphere');
  revalidatePath(`/sphere/communities/${communityId}`);
  return community.is_private
    ? campusOk('Join request sent', {
        description: 'A moderator will review your request.',
        tone: 'warning',
      })
    : campusOk('Joined community');
}

export async function decideJoinAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const membershipId = readUuid(formData, 'membershipId');
  const decision = formData.get('decision');
  if (decision !== 'approve' && decision !== 'reject') {
    return campusFail('Invalid join-request decision.');
  }

  const supabase = await createClient();
  const { data: request, error: requestError } = await supabase
    .from('sphere_memberships')
    .select('community_id, status')
    .eq('id', membershipId)
    .maybeSingle();
  if (requestError) throw new Error('Could not load the join request.');
  if (!request || request.status !== 'pending') {
    return campusFail('Pending join request not found');
  }
  if (!(await canModerateCommunity(supabase, user.id, request.community_id))) {
    return campusFail('You are not allowed to review this join request.');
  }

  const { data: updatedRequest, error } = await supabase
    .from('sphere_memberships')
    .update({ status: decision === 'approve' ? 'active' : 'rejected' })
    .eq('id', membershipId)
    .eq('community_id', request.community_id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle();
  if (error) return campusFail('Could not update join request');
  if (!updatedRequest) return campusFail('The join request was already changed.');

  revalidatePath('/sphere');
  revalidatePath(`/sphere/communities/${request.community_id}`);
  return campusOk(decision === 'approve' ? 'Member approved' : 'Join request declined', {
    tone: decision === 'approve' ? 'success' : 'info',
  });
}

export async function createPostAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const communityId = readUuid(formData, 'communityId');
  const title = String(formData.get('title') ?? '').trim();
  const body = sanitizeRichText(String(formData.get('body') ?? ''));
  if (!title || !richTextToPlain(body)) {
    return campusFail('Could not publish post', 'Add a title and post content.');
  }

  const supabase = await createClient();
  await ensureActiveMembership(supabase, user.id, communityId);
  const { error } = await supabase.from('sphere_posts').insert({
    community_id: communityId,
    author_id: user.id,
    title,
    body,
  });
  if (error) return campusFail('Could not publish post');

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
    if (notificationError)
      throw new Error('Post created, but a member notification could not be sent.');
  }

  revalidatePath(`/sphere/communities/${communityId}`);
  return campusOk('Post published', { description: title });
}

export async function updatePostAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const postId = readUuid(formData, 'postId');
  const communityId = readUuid(formData, 'communityId');
  const title = String(formData.get('title') ?? '').trim();
  const body = sanitizeRichText(String(formData.get('body') ?? ''));
  if (!title || !richTextToPlain(body)) {
    return campusFail('Could not save post', 'Add a title and post content.');
  }

  const supabase = await createClient();
  const { data: post, error: postError } = await supabase
    .from('sphere_posts')
    .select('author_id')
    .eq('id', postId)
    .eq('community_id', communityId)
    .maybeSingle();
  if (postError) throw new Error('Could not load the post.');
  if (!post) return campusFail('Post not found');
  if (post.author_id !== user.id && !(await canModerateCommunity(supabase, user.id, communityId))) {
    return campusFail('You cannot edit this post');
  }

  const { error } = await supabase
    .from('sphere_posts')
    .update({ title, body })
    .eq('id', postId)
    .eq('community_id', communityId);
  if (error) return campusFail('Could not save post');
  revalidatePath(`/sphere/communities/${communityId}`);
  return campusOk('Post updated', { description: title });
}

export async function commentAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const postId = readUuid(formData, 'postId');
  const body = String(formData.get('body') ?? '').trim();
  if (!body) return campusFail('Could not add comment', 'Write a comment first.');

  const supabase = await createClient();
  const { data: post, error: postError } = await supabase
    .from('sphere_posts')
    .select('community_id')
    .eq('id', postId)
    .maybeSingle();
  if (postError) throw new Error('Could not load the post.');
  if (!post) return campusFail('Post not found or not visible to you');
  await ensureActiveMembership(supabase, user.id, post.community_id);

  const { error } = await supabase.from('sphere_comments').insert({
    post_id: postId,
    author_id: user.id,
    body,
  });
  if (error) return campusFail('Could not add comment');
  revalidatePath(`/sphere/communities/${post.community_id}`);
  return campusOk('Comment posted', {
    message: { from: 'You', text: body.slice(0, 140) },
  });
}

export async function deletePostAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const postId = readUuid(formData, 'postId');
  const communityId = readUuid(formData, 'communityId');
  const supabase = await createClient();
  const { count, error } = await supabase
    .from('sphere_posts')
    .delete({ count: 'exact' })
    .eq('id', postId)
    .eq('community_id', communityId);
  if (error) return campusFail('Could not delete post');
  if (count === 0) return campusFail('Post not found or you are not allowed to delete it.');
  revalidatePath(`/sphere/communities/${communityId}`);
  return campusOk('Post deleted');
}

export async function reportPostAction(formData: FormData) {
  const user = await getActiveUser();
  if (!user) return campusFail('Sign in required');
  const postId = readUuid(formData, 'postId');
  const reason = String(formData.get('reason') ?? 'spam').trim();
  if (!reason || reason.length > 500) return campusFail('Could not send report');

  const supabase = await createClient();
  const { error } = await supabase.from('sphere_reports').insert({
    post_id: postId,
    reporter_id: user.id,
    reason,
  });
  if (error) return campusFail('Could not send report');
  return campusOk('Report received', {
    tone: 'info',
    description: 'Moderators will review this post.',
  });
}
