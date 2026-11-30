import { useEffect, useState, useRef } from 'react'
import Profile from './components/Profile'
import { getProfile, getFriendProfile } from './api'
import type { UserProfile } from './api'
import skyBackground from './assets/sky_background.png'
import Explore from './components/Explore'
import Meetings from './components/Meetings'
import './templates/menu.css'
import Garden from './components/Garden'
import Messages from './components/Messages'
import Friends from './components/Friends'
import Launch from './components/Launch'
import About from './components/About'

type Screen = 
  |'profile' 
  | 'explore' 
  | 'meetings' 
  | 'garden' 
  | 'view_profile' 
  | 'messages' 
  | 'friends' 
  | 'login' 
  | 'about'

function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('access_token')
  )

  const [profile, setProfile] = useState<UserProfile | null>(null)

  const [friendProfile, setFriendProfile] = useState<UserProfile | null>(null)

  const [loading, setLoading] = useState(true)

  const [meetingCount, setMeetingCount] = useState(0)

  const [messageCount, setMessageCount] = useState(0)

  const [friendCount, setFriendCount] = useState(0)

  const [friendRequestCount, setFriendRequestCount] = useState(0)

  const [menuOpen, setMenuOpen] = useState(false)

  const [prevScreen, setPrevScreen] = useState<'garden' | 'friends' | 'login'>('garden')

  const [screen, setScreen] = useState<Screen>(() => {
    return window.location.pathname === '/about' ? 'about' : 'profile'
  }) 

  const socketRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    async function loadExistingSession() {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const data = await getProfile(token)
        setProfile(data)
      } catch {
        localStorage.removeItem('access_token')
        setToken(null)
        setProfile(null)
      } finally {
        setLoading(false)
      }
    }

    loadExistingSession()
  }, [token])

  useEffect(() => {
    if (!token) {
      return
    }

    let isActive = true
    let reconnectTimeout: number | null = null

    function connect() {
      if (!isActive) return

      const socket = new WebSocket(
        `${import.meta.env.VITE_WS_URL}/ws?token=${token}`
      )

      socketRef.current = socket

      socket.onopen = () => {
        console.log('WebSocket connected')
      }

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data)

        if (data.type === 'welcome') {
          setMeetingCount(data.unviewed_meeting_count)
          setMessageCount(data.unviewed_message_count)
          setFriendCount(data.friend_count)
          setFriendRequestCount(data.friend_request_count)
        }

        if (data.type === 'meeting_count_updated') {
          setMeetingCount(data.count)
        }

        if (data.type === 'message_count_updated') {
          setMessageCount(data.count)
        }

        if (data.type === 'friend_count_updated') {
          setFriendCount(data.count)
        }

        if (data.type === 'request_count_updated') {
          setFriendRequestCount(data.count)
        }
      }

      socket.onerror = (error) => {
        console.error('WebSocket error:', error)
      }

      socket.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        socketRef.current = null

        if (!isActive) return

        if (event.code === 1008) {
          localStorage.removeItem('access_token')
          setToken(null)
          setProfile(null)
          return
        }

        reconnectTimeout = window.setTimeout(connect, 2000)
      }
    }

    connect()

    return () => {
      isActive = false
      
      if (reconnectTimeout !== null) {
        clearTimeout(reconnectTimeout)
      }

      if (socketRef.current) {
        socketRef.current.onclose = null
        socketRef.current.close()
        socketRef.current = null
      }
    }
  }, [token])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [token, screen])

  function handleLogin(accessToken: string) {
    localStorage.setItem('access_token', accessToken)
    setToken(accessToken)
  }

  async function handleLogout() {
    const activeToken = token || localStorage.getItem('access_token')

    if (socketRef.current) {
     socketRef.current.onclose = null
     socketRef.current.onerror = null
     socketRef.current.close()
     socketRef.current = null
    }

    localStorage.removeItem('access_token')
    setToken(null)
    setProfile(null)
    setMeetingCount(0)
    setMessageCount(0)
    setFriendCount(0)
    setFriendRequestCount(0)
    setScreen('profile')

    if (activeToken) {
      fetch(`${import.meta.env.VITE_API_URL}/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${activeToken}`
        }
      }).catch((error) => {
        console.error('Background logout clean-up failed:', error)
      })
    }
  }

  function handleMeetings() {
    setScreen('meetings')
  }

  async function handleFriendProfile(friendId: number) {
    if (!token) return
    try {
      const data = await getFriendProfile(friendId, token)
      setFriendProfile(data)
      
      if (screen == 'garden') {
        setPrevScreen('garden')
      } else {
        setPrevScreen('friends')
      }

      setScreen('view_profile')
    } catch (error) {
      console.error(error)
      alert(error instanceof Error ? error.message : 'Failed to view profile.')
    }
  }

  if (loading) {
    return (
      <main className="app">
        <div className="loading-card">
          <h1>Sonder</h1>
          <p>Loading...</p>
        </div>
      </main>
    )
  }

  return (
    <main 
      className={`app ${!profile ? 'auth-background' : `${screen}-background`}`}
      style={
        !profile
          ? { backgroundImage: `url(${skyBackground})` }
          : undefined
      }
    >
      <div className="app-container">

      {!profile && screen !== 'about' && (
        <Launch 
          onLogin={handleLogin}
        /> 
      )}

      {profile && (
        <header className="navbar">
          <div className="navbar-container">
            <button
              className="navbar-brand"
              onClick={() => {
                window.history.pushState({}, '', '/')
                setScreen('profile')
                setMenuOpen(false)
              }}
            >
              SONDER
            </button>

            <button
              className="navbar-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <nav className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
              <ul className="nav-links">

                <li>
                  <button
                    className={screen === 'profile' ? 'nav-link active' : 'nav-link'}
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setScreen('profile')
                      setMenuOpen(false)
                    }}
                  >
                    Profile
                  </button>
                </li>

                <li>
                  <button
                    className={screen === 'explore' ? 'nav-link active' : 'nav-link'}
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setScreen('explore')
                      setMenuOpen(false)
                    }}
                  >
                    Explore
                  </button>
                </li>

                <li>
                  <button
                    className={screen === 'garden' ? 'nav-link active' : 'nav-link'}
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setScreen('garden')
                      setMenuOpen(false)
                    }}
                  >
                    Garden
                  </button>
                </li>

                <li>
                  <div 
                    className={screen === 'friends' ? 'nav-link active' : 'nav-link'}
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setScreen('friends')
                      setMenuOpen(false)
                    }}
                  >
                    <button
                      className="friends-page-button"
                    >
                      Friends

                      {friendRequestCount > 0 && (
                        <span className="friend-request-count">
                          {friendRequestCount}
                        </span>
                      )}
                      </button>
                  </div>
                  
                </li>

                <li>
                  <div 
                    className={screen === 'messages' ? 'nav-link active' : 'nav-link'}
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setScreen('messages')
                      setMenuOpen(false)
                    }}
                  >
                    <button
                      className="inbox-button"
                    >
                      Inbox

                      {messageCount > 0 && (
                      <span className="message-count">
                        {messageCount}
                      </span>
                    )}
                    </button>
                  </div>
                </li>

                <li>
                    <button 
                      className={screen === 'about' ? 'nav-link active' : 'nav-link' }
                      onClick={() => {
                        window.history.pushState({}, '', '/about')
                        setScreen('about')
                        setMenuOpen(false)
                      }}
                    >
                      About
                    </button>
                </li>

                <li className="logout-item">
                  <button
                    className="logout-button"
                    onClick={() => {
                      window.history.pushState({}, '', '/')
                      setMenuOpen(false)
                      handleLogout()
                    }}
                  >
                    Logout
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </header>
      )}

      {profile && token && screen === 'profile' && (
        <Profile 
          profile={profile}
          currentUserId={profile.id}
          token={token}
          onProfileUpdate={setProfile}
        />
      )}

      {profile && token && screen === 'explore' && (
        <Explore
          token={token}
          meetingCount={meetingCount}
          onMeetings={handleMeetings}
        />
      )}

      {profile && token && screen === 'meetings' && (
        <Meetings
          profile={profile}
          token={token}
          onMeetingCountChange={setMeetingCount}
        />
      )}

      {profile && token && screen === 'garden' && (
        <Garden
          token={token}
          onFriendProfile={handleFriendProfile}
        />
      )}

      {profile && token && screen === 'messages' && (
        <Messages
          token={token}
          messageCount={messageCount}
          onMessageCountChange={setMessageCount}
        />
      )}

      {profile && token && screen === 'friends' && (
        <Friends 
          token={token}
          friendCount={friendCount}
          requestCount={friendRequestCount}
          onFriendCountChange={setFriendCount}
          onRequestCountChange={setFriendRequestCount}
          onFriendProfile={handleFriendProfile}
        />
      )}

      {profile && token && screen == 'view_profile' && friendProfile && (
        <div className="friend-profile-view">
          <button
            className="back-button"
            onClick={() => {
              setScreen(prevScreen)
              setFriendProfile(null)
            }}
          >
            Back
          </button>
          
          <Profile 
            profile={friendProfile}
            currentUserId={profile.id}
            token={token}
            onProfileUpdate={() => {}}
          />
        </div>
      )}

      {screen === 'about' && (
        <div>
          <About />
        </div>
        
      )}
      </div>
    </main>
  )
}

export default App