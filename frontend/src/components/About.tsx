import Greeting from '../assets/screenshots/greetings.png' 
import Gift from '../assets/screenshots/gifts.png'
import Garden from '../assets/screenshots/garden.png'
import GardenProfile from '../assets/screenshots/gardenprofile.png'
import ProfileScreenshot from '../assets/screenshots/profile.png'
import EditScreenshot from '../assets/screenshots/editprofile.png'
import InboxScreenshot from '../assets/screenshots/inbox.png'
import MessageScreenshot from '../assets/screenshots/message.png'
import '../templates/about.css'


export default function About() {
    return (
        <div className="about-section">
            <h2>Overview</h2>
            <div className="overview-card">
                <div className="overview-blurb">
                <p>
                    Have you ever taken a look at the world around you and realized that every single person 
                    is living a life as vivid and complex as your own? 
                </p>
                <p>
                    That sensation is known as sonder, which is an experience that this app is designed to evoke.
                </p>
                <p>
                    Sonder is an app that seeks to connect people in a way that requires little to no 
                    commitment. While traditional social apps demand sustained conversation, which can feel 
                    draining, high-pressure, or awkward, Sonder reimagines social interaction as an idle, 
                    continuous experience.
                </p>
                <p>
                    Users keep the application open while going about their day. When two 
                    users cross paths, the app facilitates an automatic exchange of custom gifts and 
                    messages. Interactions wrap up immediately, and received flowers are planted in each 
                    user's personal virtual garden. The garden then becomes a visual showcase of shared 
                    moments and digital encounters.
                </p>
                </div>
            </div>
            

            <h2 className="features-title">Key Features</h2>
            <div className="features-card">
                <div className="feature">
                    <h3>Passive Virtual Encounters</h3>
                    <p>Connect with nearby, active users naturally without the pressure of live text chatting.</p>
                    <div className="about-wrapper">
                        <img className="about-img" src={Greeting}/>
                    </div>
                </div>

                <div className="feature">
                    <h3>Custom Gift & Message Exchange</h3>
                    <p>Send and receive personalized pre-set messages and unique flower gifts.</p>
                    <div className="about-wrapper">
                        <img className="about-img" src={Gift}/>
                    </div>
                </div>

                <div className="feature">
                    <h3>Dynamic Garden Visualization</h3>
                    <p>Watch your virtual garden flourish as you encounter more people over time.</p>
                    <div className="garden-imgs">
                        <img className="about-img" src={Garden}/>
                        <img className="about-img" src={GardenProfile} />
                    </div>
                </div>
                
                <div className="feature">
                    <h3>Avatar Customization</h3>
                    <p>Choose how you want to represent yourself to other users.</p>
                    <div className="profile-imgs">
                        <img className="about-img" src={ProfileScreenshot} />
                        <img className="about-img" src={EditScreenshot} />
                    </div>
                </div>
                
                <div className="feature">
                    <h3>Friends & Direct Messaging</h3>
                    <p>Open up more extensive communication with users who you friend; optional and reversible.</p>
                    <div className="message-imgs">
                        <img className="about-img" src={InboxScreenshot} />
                        <img className="about-img" src={MessageScreenshot} />
                    </div>
                </div>
                
            </div>
            
            <h2 className="powerpoint-title">Poster</h2>
            <div className="powerpoint-section">
                <iframe 
                    className="powerpoint"
                    src="https://docs.google.com/presentation/d/e/2PACX-1vRnVrNALxr2-DC2F1IvqJm2JhFsw76zB-lSIFpM6ovDCHPN2gBPdW53vSdwyf2JDg/pubembed?start=false&loop=false&delayms=3000" 
                    allow="fullscreen"
                >
                </iframe>
            </div>
        </div>
    )
}