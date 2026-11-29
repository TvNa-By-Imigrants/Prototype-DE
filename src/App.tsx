import { useState } from "react"

import {
  AuthDialog,
  CreatePostDialog,
  FeedPage,
  Home,
  LogoutDialog,
  NotBuiltPage,
  PlaceDetailPage,
  PlacePage,
  PlanPage,
  PostDetailPage,
  ProfilePage,
  SettingsPage,
  type AuthMode,
} from "@/components/page"
import { AppShell } from "@/components/shell"
import { Toaster } from "@/components/ui/toast"
import {
  currentUserHandle,
  getProfile,
  type FeedPost,
  type PlaceItem,
  type Profile,
} from "@/data"

/** Prototype only: the signed-in user's profile lives in local state. */
const seedUser = getProfile(currentUserHandle)!

function App() {
  const [active, setActive] = useState("/")
  const [selectedPlace, setSelectedPlace] = useState<PlaceItem | null>(null)
  const [selectedPost, setSelectedPost] = useState<FeedPost | null>(null)
  // One set for the whole app: a post liked in the detail view is still liked
  // on the card behind it.
  const [likedIds, setLikedIds] = useState<ReadonlySet<string>>(new Set())
  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(new Set())
  const [planPlaceIds, setPlanPlaceIds] = useState<string[]>([])
  const [profileHandle, setProfileHandle] = useState<string | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)
  const [user, setUser] = useState<Profile>(seedUser)

  const handleNavChange = (href: string) => {
    setSelectedPlace(null)
    setSelectedPost(null)
    setProfileHandle(null)
    setActive(href)
  }

  const toggleLike = (id: string) => {
    // Copy, never mutate — React only re-renders on a new reference.
    setLikedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSave = (id: string) => {
    setSavedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const togglePlan = (placeId: string) => {
    setPlanPlaceIds((current) =>
      current.includes(placeId)
        ? current.filter((id) => id !== placeId)
        : [...current, placeId]
    )
  }

  const addToPlan = (placeId: string) => {
    setPlanPlaceIds((current) =>
      current.includes(placeId) ? current : [...current, placeId]
    )
  }

  const openPost = (post: FeedPost) => {
    setSelectedPlace(null)
    setSelectedPost(post)
  }

  const openPlace = (place: PlaceItem) => {
    setSelectedPost(null)
    setSelectedPlace(place)
  }

  const openProfile = (handle: string) => {
    setSelectedPlace(null)
    setProfileHandle(handle)
    setActive("/profile")
  }

  const openAuth = (mode: AuthMode) => {
    setSelectedPlace(null)
    setProfileHandle(null)
    setAuthMode(mode)
  }

  /** Signed-in users can view any profile; visitors get the auth dialog. */
  const handleOpenAuthor = (handle: string) => {
    if (!signedIn) {
      openAuth("login")
      return
    }
    openProfile(handle)
  }

  const viewingProfile = profileHandle ? getProfile(profileHandle) : undefined
  const isOwnerProfile = !!viewingProfile && viewingProfile.handle === user.handle

  return (
    <Toaster>
      <AppShell
        active={active}
        onActiveChange={handleNavChange}
        hideBottomNav={!!selectedPlace}
        signedIn={signedIn}
        user={{ name: user.name, handle: user.handle, avatar: user.avatar }}
        onAuthAction={openAuth}
        onSignOut={() => setLogoutOpen(true)}
        onOpenProfile={() => openProfile(user.handle)}
        onOpenSettings={() => handleNavChange("/settings")}
        // One gate for both entry points: visitors get the login dialog.
        onCreatePost={() => (signedIn ? setComposerOpen(true) : openAuth("login"))}
      >
        {selectedPost ? (
          <PostDetailPage
            key={selectedPost.id}
            post={selectedPost}
            liked={likedIds.has(selectedPost.id)}
            saved={savedIds.has(selectedPost.id)}
            inPlan={planPlaceIds.includes(selectedPost.placeId)}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
            onTogglePlan={togglePlan}
            onBack={() => setSelectedPost(null)}
            onOpenAuthor={handleOpenAuthor}
          />
        ) : selectedPlace ? (
          <PlaceDetailPage
            place={selectedPlace}
            onBack={() => setSelectedPlace(null)}
            onViewOnMap={() => {
              setSelectedPlace(null)
              setActive("/map")
            }}
            onAddToPlan={(place) => {
              addToPlan(place.id)
              setSelectedPlace(null)
              setActive("/plan")
            }}
          />
        ) : active === "/profile" ? (
          viewingProfile ? (
            <ProfilePage
              key={viewingProfile.handle}
              profile={isOwnerProfile ? user : viewingProfile}
              isOwner={isOwnerProfile}
              onBack={() => handleNavChange("/feed")}
              onSaveProfile={setUser}
              onNavigate={handleNavChange}
              likedIds={likedIds}
              onToggleLike={toggleLike}
              onOpenPost={openPost}
            />
          ) : (
            <NotBuiltPage pageName="Profile" onNavigate={handleNavChange} />
          )
        ) : active === "/settings" ? (
          <SettingsPage
            profile={user}
            email="dara@example.com"
            onSaveProfile={setUser}
            onSignOut={() => setLogoutOpen(true)}
          />
        ) : active === "/" ? (
          <Home
            onNavigate={setActive}
            onSelectPlace={setSelectedPlace}
            onGoNow={() => setActive("/map")}
            onAddToPlan={(place) => {
              addToPlan(place.id)
              setActive("/plan")
            }}
            onOpenAuthor={handleOpenAuthor}
            likedIds={likedIds}
            onToggleLike={toggleLike}
            onOpenPost={openPost}
          />
        ) : active === "/feed" ? (
          <FeedPage
            likedIds={likedIds}
            savedIds={savedIds}
            planPlaceIds={planPlaceIds}
            onToggleLike={toggleLike}
            onToggleSave={toggleSave}
            onTogglePlan={togglePlan}
            onOpenAuthor={handleOpenAuthor}
            onOpenPost={openPost}
            onOpenPlace={openPlace}
            onNavigate={handleNavChange}
          />
        ) : active === "/place" ? (
          <PlacePage
            onSelectPlace={setSelectedPlace}
            onNavigate={setActive}
            onGoNow={() => setActive("/map")}
            onAddToPlan={(place) => {
              addToPlan(place.id)
              setActive("/plan")
            }}
          />
        ) : active === "/plan" ? (
          <PlanPage
            placeIds={planPlaceIds}
            onNavigate={handleNavChange}
            onOpenPlace={openPlace}
          />
        ) : (
          <NotBuiltPage pageHref={active} onNavigate={setActive} />
        )}
      </AppShell>

      <AuthDialog
        open={authMode !== null}
        mode={authMode ?? "login"}
        onOpenChange={(open) => setAuthMode(open ? (authMode ?? "login") : null)}
        onSignedIn={() => {
          setSignedIn(true)
          setAuthMode(null)
          setActive("/")
        }}
      />

      <CreatePostDialog
        open={composerOpen}
        author={{ name: user.name, avatar: user.avatar }}
        onOpenChange={setComposerOpen}
      />

      <LogoutDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        onConfirm={() => {
          setLogoutOpen(false)
          setSignedIn(false)
          setProfileHandle(null)
          openAuth("login")
        }}
      />
    </Toaster>
  )
}

export default App
