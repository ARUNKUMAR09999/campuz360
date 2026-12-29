import { notFound, redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import {
  Button,
  CampusDateStamp,
  CampusToastForm,
  ConfirmAction,
  DialogFormFooter,
  EmptyState,
  FormDrawer,
  Input,
  ItemCard,
  Label,
  ListPagination,
  ListToolbar,
  ModuleChrome,
  PageIntro,
  RichTextField,
  RichTextView,
  listRange,
  listTotalPages,
  parseListQuery,
} from '@campuz360/ui';
import { createPostAction, decideJoinAction } from '../../actions';
import { CommunityPostCard, type CommunityPost } from '../../../components/CommunityPostCard';
import { loadCampusInboxPreview } from '../../../lib/inbox-preview';
import { SPHERE_NAV } from '../../../lib/nav';

type PendingMembership = {
  id: string;
  profiles?: { display_name?: string | null } | null;
};

export default async function CommunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; pageSize?: string }>;
}) {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const { id } = await params;
  const { page, pageSize } = parseListQuery(await searchParams);
  const { from, to } = listRange(page, pageSize);
  const supabase = await createClient();

  const [
    { data: membership, error: membershipError },
    { data: community, error: communityError },
    permissions,
  ] = await Promise.all([
    supabase
      .from('sphere_memberships')
      .select('role, status')
      .eq('community_id', id)
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase.from('sphere_communities').select('*').eq('id', id).maybeSingle(),
    getUserPermissions(user.id),
  ]);
  if (membershipError) throw new Error('Could not load your community membership.');
  if (communityError) throw new Error('Could not load the community.');
  if (!community) notFound();

  const isActiveMember = membership?.status === 'active';
  const canModerate =
    permissions.includes('sphere.moderate') ||
    permissions.includes('sphere.admin') ||
    (isActiveMember && membership.role === 'moderator');
  const {
    data: postData,
    count,
    error: postsError,
  } = await supabase
    .from('sphere_posts')
    .select('*, sphere_comments(*), profiles:author_id(display_name)', { count: 'exact' })
    .eq('community_id', id)
    .order('created_at', { ascending: false })
    .range(from, to);
  if (postsError) throw new Error('Could not load community posts.');

  const posts = (postData ?? []) as CommunityPost[];
  const totalCount = count ?? 0;
  const totalPages = listTotalPages(totalCount, pageSize);
  if (totalCount > 0 && page > totalPages) {
    redirect(`/communities/${id}?pageSize=${pageSize}&page=${totalPages}`);
  }

  const { data: pending, error: pendingError } = await supabase
    .from('sphere_memberships')
    .select('*, profiles:user_id(display_name)')
    .eq('community_id', id)
    .eq('status', 'pending');
  if (pendingError) throw new Error('Could not load community join requests.');
  const pendingRequests = (pending ?? []) as PendingMembership[];
  const inbox = await loadCampusInboxPreview(user.id);

  return (
    <ModuleChrome
      title="Sphere"
      moduleId="sphere"
      color="#0ea5a4"
      homeHref="/sphere"
      currentPath="/sphere"
      nav={SPHERE_NAV}
      permissions={permissions}
      {...inbox}
    >
      <PageIntro
        kicker="Sphere"
        title={community.name}
        description="Read posts, join the conversation, and moderate membership requests."
        actions={
          isActiveMember ? (
            <FormDrawer
              inline
              label="New post"
              description="Give the post a title, then write the update with formatted text."
            >
              <CampusToastForm
                action={createPostAction}
                className="space-y-4"
                loading="Publishing post..."
                success={{ title: 'Post published', description: 'The community feed is updated.' }}
                error={{
                  title: 'Could not publish post',
                  description: 'Please try again in a moment.',
                }}
              >
                <input type="hidden" name="communityId" value={id} />
                <div className="space-y-1">
                  <Label htmlFor="post-title">Post title</Label>
                  <Input id="post-title" name="title" required />
                </div>
                <RichTextField
                  name="body"
                  label="Post content"
                  required
                  maxLength={5000}
                  placeholder="Share an update"
                />
                <DialogFormFooter
                  className="flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between"
                  primary={
                    <Button type="submit" className="w-full sm:w-auto">
                      Publish post
                    </Button>
                  }
                />
              </CampusToastForm>
            </FormDrawer>
          ) : null
        }
      />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 rounded-[28px] border border-line bg-white p-5">
        <RichTextView value={community.description} className="min-w-0 flex-1 text-mut" />
        {community.created_at ? (
          <CampusDateStamp value={community.created_at} label="Created" />
        ) : null}
      </div>
      {canModerate && pendingRequests.length ? (
        <div className="mb-6 space-y-3">
          <h2 className="text-lg font-extrabold">Join requests</h2>
          {pendingRequests.map((joinRequest) => (
            <ItemCard
              key={joinRequest.id}
              accent="#0ea5a4"
              eyebrow="Pending"
              title={joinRequest.profiles?.display_name ?? 'Member'}
              actions={
                <div className="flex items-center gap-2">
                  <ConfirmAction
                    action={decideJoinAction}
                    fields={{ membershipId: joinRequest.id, decision: 'approve' }}
                    triggerLabel="Approve"
                    triggerAriaLabel={`Approve ${joinRequest.profiles?.display_name ?? 'member'}`}
                    title="Approve join request"
                    description="This lets the person into the community."
                    subject={joinRequest.profiles?.display_name ?? 'Member'}
                    subjectMeta={community.name}
                    consequence="They become an active member and can read and post in this community."
                    confirmLabel="Approve member"
                  />
                  <CampusToastForm
                    action={decideJoinAction}
                    loading="Updating join request..."
                    success={{
                      title: 'Join request declined',
                      description: 'The person stays outside this community.',
                      tone: 'info',
                    }}
                    error={{
                      title: 'Could not update join request',
                      description: 'Please try again in a moment.',
                    }}
                  >
                    <input type="hidden" name="membershipId" value={joinRequest.id} />
                    <input type="hidden" name="decision" value="reject" />
                    <Button
                      type="submit"
                      size="sm"
                      variant="danger"
                      aria-label={`Decline ${joinRequest.profiles?.display_name ?? 'member'}`}
                    >
                      Decline
                    </Button>
                  </CampusToastForm>
                </div>
              }
            />
          ))}
        </div>
      ) : null}
      <ListToolbar
        action={`/sphere/communities/${id}`}
        pageSize={pageSize}
        totalCount={totalCount}
        noun="posts"
      />
      {!posts.length ? (
        <EmptyState
          title="No posts yet"
          description="Publish the first update for this community."
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <CommunityPostCard
              key={post.id}
              post={post}
              communityId={id}
              canEdit={canModerate || post.author_id === user.id}
              canDelete={canModerate || post.author_id === user.id}
              canComment={isActiveMember}
            />
          ))}
        </div>
      )}
      <ListPagination
        pathname={`/sphere/communities/${id}`}
        page={page}
        pageSize={pageSize}
        totalCount={totalCount}
        params={{ pageSize }}
        noun="posts"
      />
    </ModuleChrome>
  );
}
