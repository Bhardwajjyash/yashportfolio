import { github } from './profile'

// Keep unpublished URLs empty. The site only renders links that exist.
export const projects = [
  {
    slug: 'rowtwine',
    name: 'RowTwine',
    featured: true,
    category: 'File automation',
    role: 'Software developer',
    pitch: 'Clean a CSV once. Run the same workflow on the next file, entirely in your browser.',
    stack: ['Web Workers', 'IndexedDB', 'CSV', 'JSON', 'Offline caching'],
    live: 'https://rowtwine.vercel.app/',
    source: null,
    docs: 'https://rowtwine.vercel.app/#/docs',
    images: [
      ['editor', 'The RowTwine editor showing four connected blocks and the resulting sales table'],
      ['rowtwine', 'RowTwine’s home page with a runnable sales cleanup example'],
    ],
    problem:
      'A new sales export arrives with duplicate orders and unpaid invoices. Repeating last month’s spreadsheet edits takes time, and a file full of customer details shouldn’t have to leave your device.',
    approach:
      'I made the cleanup steps visible. Each block does one job, and the connections show which table the next step will receive. You can inspect an intermediate result before trusting the final file.',
    product:
      'Start with a template or drop in a CSV. Connect blocks to clean text, filter rows, join tables or calculate a column. Save the workflow, then select a fresh file the next time you need it.',
    system:
      'A worker processes the rows locally. IndexedDB holds the workflow, configuration and execution history. The input and generated tables stay in memory until you download the result.',
    decision:
      'An interactive preview starts with up to 500 rows per input. Run processes the complete file. Keeping these separate lets you check a rule as you edit without treating a sample as a final report.',
    challenge:
      'A phone number can look like a number right up until a leading zero disappears. RowTwine keeps identifiers such as phone and roll numbers as text and lets you override a column’s type.',
    result:
      'The bundled sales example starts with 1,248 rows. Removing duplicate order IDs leaves 1,186. Filtering for paid orders produces 876 rows. Open the live demo to repeat the same run.',
    flow: ['1,248 imported', '1,186 unique', '876 paid', 'Export CSV'],
  },
  {
    slug: 'bhejafry',
    name: 'BhejaFry',
    featured: true,
    category: 'Multiplayer trivia',
    role: 'Full-stack developer',
    pitch:
      'A live trivia room where friends race to guess the answer, chat and watch the scores change.',
    stack: ['React', 'Node.js', 'Socket.IO', 'Redis', 'Prisma', 'PostgreSQL', 'Docker', 'MinIO'],
    live: 'https://bhejafry.fun/',
    source: null,
    images: [['bhejafry', 'BhejaFry’s join screen with guest play and sign-in options']],
    problem:
      'In a timed game, the players need one shared answer to a simple question. Who got it right first? That gets tricky when several guesses arrive close together.',
    approach:
      'I kept the timing and scoring rules on the server. Players send guesses, and the room receives the outcome. A browser only needs to show its player what happened.',
    product:
      'Join as a guest or sign in, play rounds with friends and send messages while the leaderboard changes. Separate rooms can run their own games.',
    system:
      'Socket.IO routes a guess to the game engine. It reads the active round from Redis, checks the answer and updates the participant’s score in PostgreSQL through Prisma. The server broadcasts the result to the room.',
    decision:
      'Round data has a natural expiry, while scores outlive a question. I used an expiring Redis hash for the round and a database increment for the total. That split makes the lifetime of each piece of state explicit.',
    challenge:
      'A player can reconnect halfway through a question. The join handler checks whether the round is active or ended and sends the corresponding state so the returning screen can catch up.',
    result:
      'A correct guess changes the shared score and sends a separate confirmation to the guesser. Try the scoring example below to see why an earlier answer earns more points.',
    flow: ['Guess', 'Round check', 'Score update', 'Room event'],
  },
  {
    slug: 'sams',
    name: 'SAMS Portal',
    featured: true,
    category: 'Academic records',
    role: 'Software engineering intern · BPIT',
    pitch:
      'One place for students, faculty and administrators to record and verify achievements at BPIT.',
    stack: ['Next.js', 'MySQL', 'Prisma', 'Cloudinary', 'Role-based access'],
    live: 'https://bpit-portal.vercel.app/',
    source: github + '/BPIT_Portal',
    images: [['sams', 'SAMS entry page with separate student, faculty and administrator portals']],
    problem:
      'The IT department at Bhagwan Parshuram Institute of Technology tracked achievements manually. Students needed a way to submit records and staff needed a consistent place to review them.',
    approach:
      'During my internship I worked with Janit Berwal and Vikram Saini on a shared system. We separated the tasks by role so a student can start a submission without navigating staff tools.',
    product:
      'Three entry points lead to dashboards for students, faculty and administrators. Staff can review requests and manage student records.',
    system:
      'Next.js routes separate the dashboards. Prisma connects the application to MySQL tables for certifications, research papers, projects and verification logs. Cloudinary handles media.',
    decision:
      'I worked on modular portal features and role-based access. Separate interfaces mean more routes to maintain, but each person sees a smaller set of choices.',
    challenge:
      'Recording an achievement and verifying it are different responsibilities. Dedicated request views give the review step a place of its own.',
    result:
      'The department gained a central portal for its achievement records. My main lesson was to design each screen around the next decision its user needs to make.',
    flow: ['Student', 'Submission', 'Staff review', 'Record'],
  },
  {
    slug: 'yash-album',
    name: 'Yash.Album',
    category: 'Social photography',
    role: 'Full-stack developer',
    pitch:
      'A social photo album for sharing pictures, following conversations and browsing photographer profiles.',
    stack: [
      'React',
      'Tailwind CSS',
      'Redux Toolkit',
      'Node.js',
      'Express',
      'MongoDB',
      'JWT',
      'Sharp',
      'Cloudinary',
    ],
    live: 'https://yash-album.onrender.com/',
    source: github + '/Yash.Album',
    images: [['album', 'The dark Yash.Album sign-in page']],
    problem:
      'Photographers want to show detail. A feed of original uploads can make browsing painfully slow, especially on a phone.',
    approach:
      'I separated the upload path from the experience of browsing an album. The server prepares an image before it becomes part of the feed.',
    product:
      'Create a profile, upload photographs, like posts and chat. A dark interface keeps the photograph at the centre of the page.',
    system:
      'React and Redux Toolkit manage the interface. Express handles JWT authentication and protected routes. MongoDB holds application records while Cloudinary serves the images.',
    decision:
      'I used Sharp to fit each post image inside an 800 × 800 box, preserving its proportions, then encoded it as a JPEG at quality 80. That moves work into publishing a photo so a visitor can browse a smaller asset.',
    challenge:
      'A photo and a conversation have different update patterns. WebSockets handle live activity while the persistent feed stays available through the API.',
    result:
      'From sign-in to publishing, the app connects profiles, photos and chat. The upload pipeline taught me to consider what a reader downloads each time someone posts.',
    flow: ['Upload', 'Sharp', 'Cloudinary', 'Feed'],
  },
  {
    slug: 'foggy-vehicle-detection',
    name: 'Foggy Vehicle Detection',
    category: 'Computer vision',
    role: 'Developer',
    pitch: 'A video pipeline for marking vehicles in low-contrast road footage.',
    stack: ['Python', 'OpenCV', 'YOLO', 'Streamlit'],
    source: github + '/foggy-vehicle-detection-',
    problem:
      'Fog reduces contrast between a vehicle and its surroundings. That makes it difficult to see what a detector is working with.',
    approach:
      'I built a Streamlit interface around a trained YOLO detector, with a confidence control for inspecting which predictions to show.',
    product:
      'Choose a still image or a video. The app marks detected vehicles with bounding boxes for visual inspection.',
    system:
      'OpenCV reads each video frame. The YOLO model predicts boxes at the selected confidence threshold, then the app writes the annotated frames to an MP4.',
    decision:
      'I load the detector once and reuse it for successive frames. The output takes its dimensions and frame rate from the source video.',
    challenge:
      'A higher confidence threshold can discard weak detections along with false positives. Exposing that control makes the trade-off visible on the same clip.',
    result:
      'The repository includes an output video for visual review. The example illustrates the pipeline on specific footage, without making a general accuracy claim.',
    flow: ['Video', 'Frames', 'YOLO', 'Draw boxes'],
  },
  {
    slug: 'plant-disease-cnn',
    name: 'Plant Disease CNN',
    category: 'Machine learning',
    role: 'Developer',
    pitch: 'An image classifier that compares uploaded leaves with 38 healthy and disease categories.',
    stack: ['Python', 'TensorFlow', 'Keras', 'NumPy', 'Streamlit'],
    live: 'https://plant-disease-recognition-by-bhardwajjyash.streamlit.app/',
    source: github + '/Plant_disease_recognition',
    note: 'The Streamlit demo may need a moment to wake up.',
    problem:
      'Leaf symptoms can look similar across crops. I wanted a way to inspect the prediction for a single image outside a training notebook.',
    approach:
      'I trained a convolutional neural network on labelled leaf images, keeping training, validation and test sets separate.',
    product:
      'A Streamlit interface accepts a leaf photo and displays the class predicted by the model.',
    system:
      'The app prepares the image as a numerical array and passes it to a TensorFlow and Keras model. The selected class maps back to a crop and condition.',
    decision:
      'Streamlit kept the upload interface in Python so I could use the same tools for prediction and model development.',
    challenge:
      'A prediction depends on consistent image preparation. I kept that step in the inference path so the model receives the input shape it expects.',
    result:
      'The demo covers 38 classes in the dataset. A photograph from outside that set can still receive one of the known labels, an important limit when interpreting a prediction.',
    flow: ['Leaf image', 'Prepare', 'CNN', 'Class label'],
  },
  {
    slug: 'produtrix',
    name: 'Produtrix',
    category: 'Study analytics',
    role: 'Full-stack developer',
    pitch: 'Study sessions from Google Calendar, arranged into a day-by-day view of consistency.',
    stack: ['React', 'Express', 'Google OAuth', 'Prisma', 'PostgreSQL', 'Recharts'],
    problem: 'A busy calendar makes it hard to tell how often you actually made time to study.',
    approach:
      'I used the events already on a study calendar as the starting point, then built views for individual sessions and longer patterns.',
    product:
      'Students can review sessions by date, browse a calendar heatmap and see progress towards monthly challenges.',
    system:
      'Google OAuth connects the calendar. The Express backend uses Google APIs and Prisma, and the React frontend presents the results.',
    decision:
      'I paired a calendar heatmap with a session list. The heatmap makes gaps visible, and the list lets you inspect the events behind a day.',
    challenge:
      'A total can hide long gaps in a study routine. Daily and monthly views let the same activity answer different questions.',
    result:
      'The project connects calendar activity with a study dashboard. The useful part is being able to move from a pattern back to the individual sessions that explain it.',
    flow: ['Calendar', 'Sessions', 'Daily view', 'Milestones'],
  },
]
export const casePath = (project) => '/projects/' + project.slug
export const projectFor = (slug) => projects.find((p) => p.slug === slug)
