# Software Requirements Specification (SRS)

## 1. Introduction
### 1.1 Purpose of this document
The purpose of this Software Requirements Specification (SRS) document is to provide a detailed overview of the software requirements for the "SignNodeTogether" application. It describes the scope of the system, its functional and non-functional requirements, and the interfaces it interacts with. This document is intended for developers, project managers, and stakeholders to understand the system's capabilities and implementation details.

### 1.2 Scope of this document
This document covers the requirements for the SignNodeTogether system, a real-time Indian Sign Language (ISL) interpreter integrated into a two-person peer-to-peer video call application. The scope includes the frontend web application, the WebRTC signaling service, and the backend machine learning pipeline (for training and inference) to translate sign language gestures into text and speech.

### 1.3 Overview
SignNodeTogether enables seamless communication by translating Indian Sign Language (ISL) gestures into text and speech during live video calls. The system comprises three main components:
- **Frontend:** A web-based interface providing the video call experience and WebRTC client capabilities.
- **Server:** A Node.js/Express WebSocket service that handles the negotiation of peer-to-peer connections.
- **Backend:** A Python backend comprising a FastAPI server for real-time inference and a model training pipeline utilizing MediaPipe, Open CV, Numpy and scikit-learn (RandomForestClassifier).

### 1.4 Business Context
The application aims to bridge the communication gap for individuals who use Indian Sign Language (ISL) by providing a real-time translation tool integrated directly into a standard video conferencing interface. This promotes accessibility and inclusivity in digital communications without requiring specialized hardware, running directly in modern web browsers.

## 2. General Description
### 2.1 Product Functions
- **Real-time Video Calling:** Facilitates two-person peer-to-peer video and audio communication using WebRTC.
- **Sign Language Recognition:** Captures video frames from the user's camera and translates ISL gestures into text in real-time.
- **Model Training Pipeline:** Extracts landmarks from training images using MediaPipe and trains a Random Forest Classifier to detect ISL signs.
- **Text-to-Speech (TTS):** Automatically synthesizes spoken audio from the translated ISL gestures.
- **User Presence & Calling:** Allows users to join with a username, view online users, and initiate or receive calls.
- **Hardware Toggles:** Provides controls to toggle the camera and microphone during a call.

### 2.2 Similar System Information
Existing systems often provide either video calling OR sign language translation independently. SignNodeTogether is unique in integrating a local ML inference pipeline directly into a real-time WebRTC communication flow, reducing reliance on third-party translation APIs and ensuring low-latency communication.

### 2.3 User Characteristics
The target users include:
- **Deaf or Hard-of-Hearing Individuals:** Users who communicate primarily via ISL.
- **General Public/Hearing Individuals:** Users who wish to communicate seamlessly with ISL speakers without knowing the language themselves.
- Users are expected to have basic computer literacy and access to a device with a webcam and microphone.

### 2.4 User Problem Statement
Communication between ISL users and non-ISL users typically requires a human interpreter or text-based chat, which can be slow and impersonal. Current video conferencing tools lack native, real-time sign language translation, creating a barrier to natural, face-to-face conversations.

### 2.5 User Objectives
- To engage in natural video conversations where ISL is understood and translated instantly.
- To easily connect with peers without complex setup procedures.
- To receive visual (text) and auditory (TTS) feedback of recognized gestures.

### 2.6 General Constraints
- **Hardware Limitations:** The accuracy of the gesture recognition depends on the quality of the user's webcam and lighting conditions.
- **Browser Support:** Requires a modern web browser that supports WebRTC, WebSockets, and the Web Speech API.
- **Network Latency:** Peer-to-peer video and frame transmission to the backend require a stable internet connection.
- **Model Scope:** Translation is limited to the gestures the machine learning model has been specifically trained on (using the provided Indian Sign Language dataset).

## 3. Functional Requirements
- **FR1:** The system shall allow users to enter a username and join a signaling room.
- **FR2:** The system shall display a list of online users and their call availability status (Available/Busy).
- **FR3:** The system shall allow a user to initiate a video call to another available user.
- **FR4:** The system shall establish a peer-to-peer media connection using WebRTC for video and audio streaming.
- **FR5:** The system shall capture video frames from the local camera at a rate of approximately 6-7 frames per second (every 150ms) and send them to the backend via WebSocket.
- **FR6:** The backend shall provide a training pipeline to extract 3D hand landmarks (x, y, z) from a dataset and train a Random Forest Classifier.
- **FR7:** The backend inference service shall process incoming frames using MediaPipe to extract and normalize hand landmarks relative to the wrist.
- **FR8:** The backend shall utilize the trained `.pkl` model to predict the ISL gesture based on the normalized landmark coordinates.
- **FR9:** The backend shall return the predicted gesture or detection status (e.g., number of hands detected) to the frontend via WebSocket.
- **FR10:** The frontend shall display the translated gesture text as a subtitle on the user interface.
- **FR11:** The frontend shall use the Web Speech API to read the translated gesture aloud if the gesture is held steady for at least 800ms.
- **FR12:** The system shall provide buttons to enable/disable the local microphone and camera, and end an active call.

## 4. Interface Requirements
### 4.1 User Interfaces
- A web-based Graphical User Interface (GUI) accessible via standard browsers.
- Input fields for username registration.
- A lobby view displaying active users.
- A video call view displaying the remote peer's video (main screen) and the local user's video (picture-in-picture).
- Subtitle overlays for displaying translated ISL text.
- Control buttons for ending calls, toggling the microphone, and toggling the camera.

### 4.2 Hardware Interfaces
- **Webcam:** Used to capture local video for both the peer-to-peer call and for backend gesture recognition.
- **Microphone:** Used to capture local audio for the peer-to-peer call.
- **Speakers/Headphones:** Used to play remote audio and the local Text-to-Speech synthesis.

### 4.3 Communications Interfaces
- **HTTP/HTTPS:** For serving the frontend application files.
- **WebRTC:** For peer-to-peer exchange of video and audio streams.
- **STUN Servers:** (e.g., `stun.l.google.com:19302`) for NAT traversal during WebRTC negotiation.
- **WebSockets (Socket.io):** For the signaling server (port 9000) to exchange SDP offers, answers, and ICE candidates.
- **WebSockets (Native):** For the connection between the frontend and the FastAPI backend (port 8000) to stream JPEG image blobs and receive JSON translation results.

### 4.4 Software Interfaces
- **MediaPipe (Python):** Integrated into the backend for extracting 3D hand landmarks from 2D images.
- **Scikit-Learn/Joblib:** Used in the backend to train and load the `RandomForestClassifier` (`isl_model.pkl`) for gesture classification.
- **Web Speech API:** Utilized in the frontend browser environment for Text-to-Speech (TTS) capabilities.

## 5. Performance Requirements
- **Latency:** The round-trip time from frame capture to displaying the predicted gesture should be minimized to support a real-time conversational feel (ideally under 500ms).
- **Frame Processing:** The backend must be capable of processing frames at the rate they are sent by the frontend (approx. 6-7 FPS) without significant queuing delays.
- **Training Performance:** The training script must efficiently process images and extract landmarks to output a trained model with an acceptable accuracy metric.
- **WebRTC Quality:** Video and audio quality will dynamically adjust based on network conditions as handled by standard WebRTC implementations.

## 6. Other Non Functional Attributes
### 6.1 Security
- WebRTC connections should ideally run over HTTPS/WSS in production environments to ensure secure media streams and signaling data.
- Camera and microphone access strictly require explicit user permission via the browser's security model.
### 6.3 Reliability
- The system gracefully handles missing ML models (reporting "Model not trained yet") without crashing the backend service.
- State management handles busy users and prevents interrupting active calls.
### 6.4 Maintainability
- The architecture is decoupled into three distinct services (Frontend, Signaling, Backend), allowing independent updates, testing, and deployment of the user interface, routing logic, and ML models.
### 6.5 Portability
- The frontend is highly portable, running on any modern OS with a compliant web browser.
- The backend and signaling servers are containerizable or runnable on standard Windows, Linux, or macOS environments with Node.js and Python installed.
### 6.6 Extensibility
- The machine learning model can be updated or re-trained via the `train_model.py` pipeline.
- The signaling server can be extended to support multi-party rooms in the future.
### 6.7 Reusability
- The backend feature extraction logic (landmark normalization) and training pipeline can be reused for other gesture recognition datasets.
- The WebRTC signaling implementation provides a solid foundation for any peer-to-peer web application.

## 7. Use Case Diagram

```mermaid
flowchart LR
    User([User])
    User --> UC1(Login / Join Room)
    User --> UC2(View Active Users)
    User --> UC3(Make Call)
    User --> UC4(Answer / Reject Call)
    User --> UC5(Toggle Media Camera/Mic)
    User --> UC6(Perform ISL Gestures)
    User --> UC7(End Call)
```

*(Conceptually representing the interactions)*
- **Actors:** User
- **System:** SignNodeTogether Application
- **Use Cases:**
  - Login / Join Room
  - View Active Users
  - Make Call
  - Answer / Reject Call
  - Toggle Media (Camera/Mic)
  - Perform ISL Gestures (Translation Trigger)
  - End Call

## 8. Use Case Descriptions
**UC1: Login / Join Room**
- **Actor:** User
- **Description:** User inputs a username to connect to the Node.js signaling server.
- **Outcome:** The user's status becomes 'Available', and they receive a list of other online peers.

**UC2: Make Call**
- **Actor:** User
- **Description:** User selects an 'Available' peer from the list and clicks 'Call'.
- **Outcome:** A WebRTC SDP offer is generated and sent to the selected peer via WebSocket.

**UC3: Perform ISL Gestures (Real-Time Translation)**
- **Actor:** User
- **Description:** While in an active call, the user performs Indian Sign Language in front of their webcam.
- **Outcome:** The frontend sends 150ms frame snapshots to the Python Backend. The backend processes the frame, predicts the gesture ("Hello", "Thank you"), and returns the text. The UI updates the subtitle and Web Speech API reads it aloud.

## 9. Activity Diagram

```mermaid
stateDiagram-v2
    [*] --> Connect
    Connect --> SelectPeer
    SelectPeer --> CallNegotiation
    
    state CallNegotiation {
        [*] --> SendOffer
        SendOffer --> ReceiveAnswer
        ReceiveAnswer --> ICEExchange
        ICEExchange --> [*]
    }
    
    CallNegotiation --> ActiveCall
    
    state ActiveCall {
        [*] --> WebRTC
        [*] --> ML
        WebRTC --> StreamAudioVideo
        ML --> CaptureFrame
        CaptureFrame --> BackendProcessing
        BackendProcessing --> PredictGesture
        PredictGesture --> PlayTTS
    }
    
    ActiveCall --> EndCall
    EndCall --> [*]
```

1. User opens the web application and connects to the Signaling Server.
2. User selects an online peer to call.
3. Call negotiation (SDP Offer/Answer & ICE exchange) completes.
4. **Parallel Paths begin:**
   - **Path A:** WebRTC streams peer-to-peer audio and video natively in the browser.
   - **Path B:** Frontend loop captures video frames -> Sends to Backend -> Backend extracts MediaPipe landmarks -> ML Model Predicts -> Result returned to Frontend -> UI Displays Subtitles & plays TTS.
5. User ends the call, WebRTC connection closes, returns to Lobby.

## 10. Sequence Diagram

```mermaid
sequenceDiagram
    participant UA as User A (Frontend)
    participant UB as User B (Frontend)
    participant SS as Signaling Server (Node.js)
    participant Backend as ML Backend (Python)

    UA->>SS: Register Username
    UB->>SS: Register Username

    UA->>SS: Send SDP Offer to User B
    SS->>UB: Relay SDP Offer

    UB->>SS: Send SDP Answer
    SS->>UA: Relay SDP Answer

    UA->>UB: Exchange ICE Candidates
    UA->>UB: Direct WebRTC Media Stream
    
    loop Real-Time Translation (every 150ms)
        UA->>Backend: WebSocket: Send Video Frame
        Backend->>Backend: MediaPipe & Random Forest
        Backend-->>UA: WebSocket: Return Translated Text
        UA->>UA: Update Subtitle & Trigger TTS
    end
```

- **User A** -> *Signaling Server*: Registers Username.
- **User B** -> *Signaling Server*: Registers Username.
- **User A** -> *Signaling Server* -> **User B**: Sends SDP Offer.
- **User B** -> *Signaling Server* -> **User A**: Returns SDP Answer.
- **User A** <-> **User B**: Direct WebRTC Media Stream starts.
- **User A** -> *Python FastAPI Server*: Sends Video Frame via WebSocket.
- *Python FastAPI Server*: Runs MediaPipe -> RandomForestClassifier.
- *Python FastAPI Server* -> **User A**: Returns recognized ISL Text.
- **User A**: UI renders text subtitle and synthesizes speech.

## 11. Data Flow Diagram (DFD)

**Level 0 Context Diagram:**

```mermaid
flowchart LR
    User1((User)) -- Video/Audio --> System[SignNodeTogether System]
    System -- Peer Video/Audio + Text/TTS --> User1
    User2((Peer User)) -- Video/Audio --> System
    System -- Peer Video/Audio + Text/TTS --> User2
```

**Level 1 System Diagram:**

```mermaid
flowchart TD
    User((User)) -- Video/Audio --> Frontend[Process 1: Frontend Client]
    Frontend -- SDP/ICE --> Signaling[Process 2: Signaling Server]
    Signaling -- SDP/ICE --> Frontend
    Frontend -- Image Frames --> Backend[Process 3: ML Inference Backend]
    Backend -- Extract Landmarks --> Model[(Data Store: isl_model.pkl)]
    Model -- Return Prediction --> Backend
    Backend -- Translated Text --> Frontend
    Frontend -- Subtitles & TTS --> User
    Frontend <--> |WebRTC Media Stream| Peer((Peer))
```

**Level 0 Context Diagram:**
- User (Video/Audio) -> [SignNodeTogether System] -> Peer (Video/Audio, Translated Text, TTS)

**Level 1 System Diagram:**
- **Process 1 (Frontend):** Handles local video, sends frames to Process 3, streams media to Peer via WebRTC.
- **Process 2 (Signaling Server):** Routes WebRTC connection metadata (SDP/ICE) between clients.
- **Process 3 (ML Backend):** Receives frames from Process 1, extracts landmarks, queries Model (Data Store), and returns text.
- **Data Store (ML Model):** Stores the `isl_model.pkl` Random Forest model used for classification.

## 12. ER Diagram (if applicable)
*(Not Applicable)*
SignNodeTogether focuses on real-time streaming and inference. It does not utilize a persistent SQL or NoSQL database. User presence is managed as an ephemeral in-memory state array on the Node.js signaling server and is wiped when connections drop.

## 13. WORK BREAKDOWN STRUCTURE (WBS)
- **1.0 Project Planning & Requirements**
  - 1.1 Requirements Definition (SRS)
  - 1.2 UI/UX Wireframing
- **2.0 Machine Learning Development**
  - 2.1 Collect ISL Dataset
  - 2.2 Develop MediaPipe Landmark Extraction Script
  - 2.3 Train Random Forest Model
  - 2.4 Test Inference Accuracy
- **3.0 Backend Services**
  - 3.1 Setup Node.js WebRTC Signaling Server
  - 3.2 Setup Python FastAPI WebSocket Server
  - 3.3 Integrate ML Model into FastAPI
- **4.0 Frontend Application**
  - 4.1 Develop Lobby & Chat Interface
  - 4.2 Implement WebRTC Peer-to-Peer Calling
  - 4.3 Implement Frame Capture & WebSocket client
  - 4.4 Integrate Web Speech API (TTS)
- **5.0 Integration & Testing**
  - 5.1 End-to-End Latency Testing
  - 5.2 Deployment and Documentation

## 14. REQUIREMENT TRACEABILITY
*(Requirement Traceability Matrix - RTM)*
| Req ID | Description | Implementation Component | Status |
|---|---|---|---|
| FR1 | User Join Room | Node.js Signaling Server | Pending |
| FR4 | WebRTC Connection | Frontend UI & Node.js | Pending |
| FR5 | Frame Capture 150ms | Frontend UI | Pending |
| FR7 | MediaPipe Extraction | Python FastAPI Backend | Pending |
| FR8 | Model Prediction | Python ML Pipeline | Pending |
| FR11| Subtitle Display | Frontend UI | Pending |
| FR12| Text-to-Speech | Frontend UI | Pending |

## 15. REFERENCES AND CONCLUSION

### 15.1 References
1. MediaPipe Hand Landmark Detection: https://developers.google.com/mediapipe/solutions/vision/hand_landmarker
2. WebRTC Standard Specification: https://webrtc.org/
3. Scikit-Learn RandomForestClassifier: https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html
4. Web Speech API Specification: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

### 15.2 Conclusion
The SignNodeTogether application aims to fundamentally bridge the communication gap for individuals utilizing Indian Sign Language (ISL). By seamlessly integrating an optimized machine learning pipeline into a real-time, peer-to-peer WebRTC video conferencing system, this product offers an accessible, browser-native solution. With detailed functional requirements, clear use cases, and a modular architecture, this SRS document provides the complete blueprint necessary for the successful development and deployment of the platform.
