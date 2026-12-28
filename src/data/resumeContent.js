import RECORDS from "./nowPlaying";

export const LABELS = {
  // records on the walls (they play in the music player, no panel)
  ...Object.fromEntries(RECORDS.map((r) => [r.key, `♪ ${r.title} - ${r.artist}`])),
  ix_yuleibot: "About Me",
  ix_resume: "Resume",
  ix_shelf: "Projects",
  ix_mbot: "SLAM & Perception",
  ix_embedded: "Embedded Systems",
  ix_FRC: "FIRST Robotics",
  ix_grocery_getter: "Grocery Getter",
  ix_rombah: "Rombah",
  ix_carina_star: "Carina Star",
  ix_geiger_guzzler: "Geiger Guzzler",
  ix_current_read: "Currently Reading",
  ix_toolbench: "Dev Skills & Tools",
  ix_progress_plant: "Budding Projects",
  ix_frames: "Photo Gallery",
  ix_magazines: "With Friends Magazine"
};

// used by the Carina Star panel and the photo gallery
const CARINA_PHOTOS = [
  { src: "/images/CarinaStar/carina_star.jpg", caption: "Carina Star, v2.3 (Blender render)" },
  { src: "/images/CarinaStar/finished_by_the_tree.jpg", caption: "Finished, by the tree (and still looking for GPS indoors)" },
  { src: "/images/CarinaStar/screen_demo.gif", caption: "The screens in action: park, walk away, follow the arrow back" },
  { src: "/images/CarinaStar/night_drive_test.jpg", caption: "Outdoor test at night: 2.5 mi, go this way" },
  { src: "/images/CarinaStar/first_assembly.jpg", caption: "First fit: screen board, GPS, compass, motor board and battery in the case" },
  { src: "/images/CarinaStar/bench_wiring.jpg", caption: "Wiring the compass under the magnifier" },
  { src: "/images/CarinaStar/solder_debugging.jpg", caption: "Redoing the compass solder joints that kept failing" },
  { src: "/images/CarinaStar/first_buzz_poster.jpg", video: "/images/CarinaStar/first_buzz.mp4", caption: "First buzz from the vibration motor" },
  { src: "/images/CarinaStar/compass_first_readings_poster.jpg", video: "/images/CarinaStar/compass_first_readings.mp4", caption: "First compass readings streaming into the Serial Monitor" },
  { src: "/images/CarinaStar/all_screens.jpg", caption: "Every screen the star can show" },
  { src: "/images/CarinaStar/case_exploded.jpg", caption: "Exploded: screen board up front, battery and compass in the back tray" },
  { src: "/images/CarinaStar/case_closed.jpg", caption: "Closed, in clear PETG" },
  { src: "/images/CarinaStar/case_engraved_side.jpg", caption: "Carina Star engraved on the side, next to the USB-C opening" },
  { src: "/images/CarinaStar/case_v2_3_blender.jpg", caption: "Case v2.3 in Blender: both halves, inside and out, and the lanyard hole" },
  { src: "/images/CarinaStar/car_unit_case.jpg", caption: "Carina Car: the little box that lives on the car's USB port" }
];

export const CONTENT = {
  ix_yuleibot: {
    title: "Hi, I'm Yulei (yoo-lay)",
    headshot: "/images/Bio/new_bio.jpeg",
    photos: [
      {
        src: "/images/Bio/bio_new.png",
        caption: "Bums on the Couch"
      },
      {
        src: "/images/Bio/WinnieYao.jpeg",
        caption: "Ft. Winnie Yao"
      },
      {
        src: "/images/OtherMoves/Other/gatekeepin_this_spot.jpeg",
        caption: "yum..."
      },
      {
        src: "/images/Bio/gross_fish.jpeg",
        caption: "Fishhh"
      },
      {
        src: "/images/Bio/fish_bowl.jpeg",
        caption: "Painting the beloved fish bowl"
      },
      {
        src: "/images/Bio/laptop_stickers.jpg",
        caption: "Laptop stickers (my pride and joy)"
      }
    ],
    sections: [
      {
        intro: "Robotics Software Engineer · Prev @ H3D (Sensor Fusion Robotics Engineering Intern), Amazon Robotics (Embedded Firmware) · Professional Development Chair, UMich Robotics Institute Undergraduate Student Council"
      },
      {
        heading: "About Me",
        intro: "I'm a senior at the University of Michigan studying Robotics Engineering and Computer Science, graduating in May 2027.",
        bullets: [
          "I'm both an artist (at heart) and an engineer, and therefore I'm drawn to anything novel (this website included).",
          "My curiosities run from RF engineering to robotics and everything that comes with it: SLAM/perception, design, and mostly middleware. The RF side comes from W8UM, the UMich radio club, where I've been dabbling in doomsday prep. I'll take the official exam soon, or at least that's what I've been saying for two semesters.",
          "I love sinking my teeth into hard problems, whether that's stalking research papers, tinkering with \"jank\" robots (favorite FRC term), or experimenting with whatever software fits the job.",
          "My robotics inspirations are Baymax from Big Hero 6, Zima Blue from Love, Death & Robots, and, closer to home, a friend and mentor at UMich, Professor Jessy Grizzle (https://grizzle.robotics.umich.edu/).",
          "Some of my favorite projects are private or under NDA, but I'm always excited to share what I can about my work in robotics and embedded systems.",
          "I hate to admit it, but I still (secretly) enjoy CAD, even in retirement from my FRC team's design subteam. This website and Grocery Getter, a recent project, are both byproducts of that.",
          "Outside of robotics, I juggle hobbies aplenty (LARPer of all trades). I play electric guitar (mediocrely) and want to pick up drums soon, if Facebook Marketplace allows. I often forget I was also classically trained in violin for 12 years.",
          "I just hit my two-year anniversary as an indulgent espresso snob, which Ann Arbor makes easy as something of a coffee mecca (Seattle, Portland, and Melbourne aside). I also love messing around with artistic mediums, and tattooing might very possibly be next."
        ]
      },
      {
        heading: "Contact",
        bullets: [
          "Website: yulei-machine-shop.com",
          "Email: yuleifu@umich.edu",
          "LinkedIn: linkedin.com/in/yulei-fu"
        ]
      }
    ],
    chips: [
      "Robotics",
      "Embedded Systems",
      "Software Engineering"
    ]
  },

  ix_resume: {
    title: "Resume",
    isResume: true,
    resumePath: "/yulei_resume.pdf",
    sections: [
      {
        heading: "View My Resume",
        bullets: [
          "Click the button below to view or download my resume",
          "Updated: December 2024"
        ]
      }
    ],
    chips: [
      "Resume",
      "PDF",
      "Download"
    ]
  },

  ix_shelf: {
    title: "Projects",
    sections: [
      {
        heading: "The Bookshelf",
        intro: "Each item on this shelf represents a chapter of my work (holy cornball) - the MBot covers SLAM & perception, the circuit board covers my embedded systems experience, and a scale replica of my high school FRC robot + a corresponding trophy covers FIRST Robotics. The frosted star is Carina Star, a Christmas present that finds your car. My all-time favorite is still Romba, my first ever robot from 7th grade, hoping to replace the shop vacuum. More to come! Click them individually for the full story. Below are the projects that don't live on the shelf (yet).",
        bullets: []
      },
      {
        heading: "Stirling Research Group - Wearable Technology Research Intern",
        subheading: "Nov 2024 - Jan 2025 | Ann Arbor, MI",
        bullets: [
          "Implemented the Keytel metabolic-rate model in JavaScript to convert real-time heart-rate data into energy-expenditure estimates, enabling accurate British Thermal Unit (BTU) tracking for 4+ hour extravehicular activity (EVA) simulations",
          "Architected data parsing from wearable heart-rate data at 20-second intervals, applied time-weighted averaging, and updated metabolic-rate estimates with 100% uptime across all test sessions",
          "Designed and developed the participant interface, displaying cumulative BTU burn and max BTU limits, allowing participants to monitor resource consumption during geological deviation tasks",
          "Created the experimenter dashboard with real-time heart rate monitoring, configurable alert thresholds, labeled task segments, and automatic data export, improving post-session analysis efficiency by 40%",
          "Connected the nRF52840 based heart-rate wearable to the testbench via bluetooth"
        ]
      },
      {
        heading: "Interactive 3D Portfolio Website (React, Three.js)",
        subheading: "Dec 2024 | Personal Project",
        bullets: [
          "CAD modeled this room in Fusion 360 (poison of choice, I will forever be a Fusion purist) before exporting to Blender for further rendering. Initial iterations of the room were based on my middle school/high school machine shop (my happy place and also where I lost some hearing), and has now deviated into what more closely resembles my off-campus apartment from years past.",
          "Built this immersive 3D portfolio using React and Three.js, transforming traditional resume into an explorable virtual machine shop",
          "Implemented object-based navigation system with raycasting for interactive resume sections, hover effects, and smooth animations"
        ]
      }
    ],
    chips: [
      "JavaScript",
      "React",
      "Three.js",
      "Blender",
      "Data Visualization",
      "Bluetooth"
    ]
  },

  ix_mbot: {
    title: "SLAM & Perception",
    sections: [
      {
        heading: "Radiation Mapping SLAM",
        bullets: [
          "Extending SLAM-based mapping to fuse radiation sensor data into spatial maps — details coming soon"
        ]
      },
      {
        heading: "MBot Planning and Perception (ROS2, C++)",
        bullets: [
          "Implemented SLAM-based localization and mapping on an MBot using ROS2 and SLAM Toolbox, achieving sub-10 cm pose accuracy",
          "Built clearance-aware A* planner with obstacle-distance grid (8-connected flood-fill), reducing waypoints by 60% via line-of-sight pruning",
          "Integrated LiDAR, odometry, and camera data for full-robot autonomy with AprilTag detection and wall-color classification"
        ]
      },
      {
        heading: "Occupancy Grid Mapping",
        bullets: [
          "Implemented log-odds occupancy grid mapping with arc-based motion model to eliminate rotational drift",
          "Achieved stable rectangular map generation with consistent wall thickness and minimal distortion",
          "Tuned hit/miss odds parameters (kHitOdds = 0.85, kMissOdds = -0.4) for optimal confidence accumulation",
          "Validated mapping accuracy using square_move and square_still2 rosbags with sub-pixel reprojection error"
        ]
      },
      {
        heading: "Particle Filter Localization & Action Model",
        bullets: [
          "Developed particle filter with custom sensor model incorporating refined range validation and sharper likelihood decay",
          "Implemented motion propagation using odometry-based action model with tuned noise parameters (k₁, k₂)",
          "Achieved real-time performance with 400-500 particles maintaining 6 Hz update rate on Raspberry Pi",
          "Integrated closed-loop correction reducing pose drift from open-loop divergence to stable localization"
        ]
      },
      {
        heading: "Vision Challenge - Camera Calibration & AprilTag Detection",
        bullets: [
          "Performed camera intrinsic calibration achieving 0.46 pixel average reprojection error across wide spatial coverage",
          "Implemented robust AprilTag detection pipeline with pose estimation for relative localization",
          "Developed color detection system using RGB channel analysis with adaptive thresholding for maze navigation",
          "Integrated multi-frame filtering to handle detection outliers and improve navigation stability"
        ]
      },
      {
        heading: "A* Planning & Frontier Exploration",
        bullets: [
          "Built obstacle distance grid using 8-connected BFS for safe path planning with wall clearance penalties",
          "Implemented A* planner with Euclidean heuristic achieving <0.01s planning time for maze navigation",
          "Developed frontier detection using adjacency analysis to identify exploration boundaries between known/unknown space",
          "Created 4-state autonomous exploration system (IDLE -> EXPLORING -> RETURNING -> ESCAPING) with dynamic goal replanning"
        ]
      }
    ],
    photos: [
      { src: "/images/SlamAndPerception/high_fidelity_slam.png", caption: "High-Fidelity SLAM" },
      { src: "/images/SlamAndPerception/map.png", caption: "Occupancy Grid Map" },
      { src: "/images/SlamAndPerception/particle_detection.png", caption: "Particle Filter Detection" },
      { src: "/images/SlamAndPerception/SLAM_pose_particle_particle_filter.png", caption: "SLAM Pose & Particles" },
      { src: "/images/SlamAndPerception/checkerboard_detection.png", caption: "Camera Calibration" },
      { src: "/images/SlamAndPerception/frontiers.png", caption: "Frontier Detection" },
      { src: "/images/SlamAndPerception/perception_and_mapping_casualty.png", caption: "Perception & Mapping Blooper" },
      { src: "/images/SlamAndPerception/mbot_break_dance_poster.jpg", video: "/images/SlamAndPerception/mbot_break_dance.mp4", caption: "MBot break dancing" }
    ],
    chips: [
      "SLAM",
      "Particle Filter",
      "A* Planning",
      "Computer Vision",
      "ROS2",
      "Occupancy Grid",
      "AprilTag",
      "Frontier Exploration",
      "Camera Calibration",
      "Autonomous Navigation"
    ]
  },

  ix_embedded: {
    title: "Embedded Systems",
    sections: [
      {
        heading: "Amazon Robotics - Embedded Software Engineer Co-Op",
        subheading: "Jan 2025 - June 2025 | Westborough, MA",
        bullets: [
          "Designed and owned a C++ logging and system log capture pipeline for a safety-certified controller to replace an ad-hoc debugging process, cutting issue-reproduction time by 85% (6 hrs to 0.75 hrs)",
          "Developed a robust multithreaded D-Bus service for embedded Linux safety systems, aggregating logs from multiple subsystems with safe batching, deterministic behavior, and low-latency IPC",
          "Deployed and designed a remote Wi-Fi diagnostics API, adding to the system’s hardware-diagnostics suite, reducing field-troubleshooting from 2+ hours to 0.03 hours for on-sites that previously had no remote pathway to inspect connectivity issues",
          "Architected, implemented, and shipped a telemetry pipeline delivering 10K+ messages/day to AWS S3 over MQTT, cutting data-loss by 94% and enabling a 7-engineer diagnostics team to finally access consistent, fleet-reliable field data"
        ]
      },
      {
        heading: "Stirling Research Group - Research Intern",
        subheading: "Nov 2024 - Jan 2025 | Ann Arbor, MI",
        bullets: [
          "Implemented the Keytel metabolic-rate model in JavaScript to convert real-time heart-rate data into energy-expenditure estimates, enabling accurate British Thermal Unit (BTU) tracking for 4+ hour extravehicular activity (EVA) simulations",
          "Architected data parsing from wearable heart-rate data at 20-second intervals, applied time-weighted averaging, and updated metabolic-rate estimates with 100% uptime across all test sessions",
          "Designed and developed the participant interface, displaying cumulative BTU burn and max BTU limits, allowing participants to monitor resource consumption during geological deviation tasks",
          "Created the experimenter dashboard with real-time heart rate monitoring, configurable alert thresholds, labeled task segments, and automatic data export, improving post-session analysis efficiency by 40%",
          "Connected the nRF52840 based heart-rate wearable to the testbench via bluetooth"
        ]
      }
    ],
    chips: [
      "C++",
      "Embedded Linux",
      "D-Bus",
      "MQTT",
      "AWS",
      "Multithreading",
      "Safety-Critical Software",
      "JavaScript",
      "Bluetooth"
    ]
  },

  ix_FRC: {
    title: "FIRST Robotics Experience",
    sections: [
      {
        heading: "Team 3322 - Team Captain",
        subheading: "May 2021 - Jun 2023",
        bullets: [
          "Led a team of 57 students in developing competition robots from conceptualization to manufacturing",
          "Managed the complete robot lifecycle, dividing team into specialized sub-teams with different focal points",
          "Established Notion for project management, creating 50+ live tool domains for future leaders",
          "Led team to compete at FRC World Championships as one of the top 2% teams in Michigan"
        ]
      },
      {
        heading: "Design Team Lead",
        bullets: [
          "Spearheaded robot design using Autodesk Fusion and SolidWorks, manufacturing 30+ robot parts",
          "Coordinated mechanical, electrical, and software integration for competition-ready systems",
          "Implemented rigorous timelines and project management to meet strict 6-week build deadlines",
          "Mentored team members in CAD, fabrication techniques, and systems thinking"
        ]
      },
      {
        heading: "Technical Skills Developed",
        bullets: [
          "Rapid prototyping and iterative design under pressure",
          "Cross-functional team leadership and coordination",
          "Mechanical design, systems integration, and manufacturing",
          "Foundation in problem-solving and creative engineering"
        ]
      }
    ],
    photos: [
      { src: "/images/FRC3322/captains.jpeg", caption: "Team Captains" },
      { src: "/images/FRC3322/comp_photo.jpeg", caption: "Comp Photo" },
      { src: "/images/FRC3322/robot_105lbs.jpeg", caption: "Robot (105 lbs)" },
      { src: "/images/FRC3322/banner_unveiling_poster.jpg", video: "/images/FRC3322/banner_unveiling.mp4", caption: "Banner Unveiling" },
      { src: "/images/FRC3322/comp_ready.jpeg", caption: "Competition Ready" },
      { src: "/images/FRC3322/2021_bot.jpeg", caption: "2021 Robot" },
      { src: "/images/FRC3322/build.jpeg", caption: "Build Session" },
      { src: "/images/FRC3322/build_2.jpeg", caption: "Build Session 2" },
      { src: "/images/FRC3322/testing.png", caption: "Robot Testing" },
      { src: "/images/FRC3322/pit_ready.jpeg", caption: "Pit Ready" },
      { src: "/images/FRC3322/pit_inspection_passed.jpeg", caption: "Inspection Passed" },
      { src: "/images/FRC3322/pit_activities.jpg", caption: "Pit Activities" },
      { src: "/images/FRC3322/wines_demo.jpeg", caption: "Wine's Demo" },
      { src: "/images/FRC3322/prototying_hs_rob.JPG", caption: "Prototyping" },
      { src: "/images/FRC3322/testing_prototype.jpg", caption: "Prototype Testing" }
    ],
    chips: [
      "Team Captain",
      "Leadership",
      "CAD",
      "Mechanical Design",
      "Project Management",
      "Manufacturing",
      "Mentorship"
    ]
  },

  ix_magazines: {
    title: "With Friends Magazine (paywall for written content...)",
    // InfoPanel shows WithFriendsHeader (zine branding + Instagram link) in place of the title
    brand: "withFriends",
    instagram: { handle: "@withfriendsmagazine", href: "https://www.instagram.com/withfriendsmagazine/" },
    sections: [
      {
        heading: "",
        intro: "",
        bullets: []
      }
    ],
    photos: [
      { src: "/images/OtherMoves/WithFriendsMagazine/0DCD1E19-90E8-4141-9638-2065E2278246_1_105_c.jpeg", caption: "Article: Left Right - With Friends magazine" },
      { src: "/images/OtherMoves/WithFriendsMagazine/40B559C7-755D-42A2-A22D-595E4DB0FBCD_1_105_c.jpeg", caption: "With Friends - Pipe Dream issue" },
      { src: "/images/OtherMoves/WithFriendsMagazine/56D7E94B-CADD-4526-9B11-4213B04E9E58_1_105_c.jpeg", caption: "Pipe Dream zine and stickers" }
    ],
    chips: []
  },

  ix_current_read: {
    title: "Currently Reading",
    sections: [
      {
        heading: "Catch-22",
        intro: "Joseph Heller"
      }
    ],
    photos: [],
    chips: []
  },

  ix_geiger_guzzler: {
    title: "Geiger Guzzler (UGV)",
    subtitle: "(H3D, Inc. - autonomous radiation-mapping UGV)",
    sections: [
      {
        heading: "Sensor Fusion Robotics Engineering Intern @ H3D, Inc.",
        subheading: "June 2026 - August 2026 | Ann Arbor, MI",
        intro: "A little ackermann-drive rover that drives itself around nuclear plants mapping radiation, so people don't have to go marinate in the radioactive sources. Not its official name, and the scale model on the shelf is as close as you'll get to a photo of it.",
        bullets: [
          "Owned end-to-end autonomy for an Ackermann-steered radiation-mapping UGV, taking the platform from non-functional to autonomously mapping and navigating a full office floor",
          "Built toward taking technicians out of high-dose survey work at nuclear plants, where U.S. plants value avoided dose at roughly $5k-$20k+ per person-rem and every hour of a ~1 GW unit's refueling outage costs ~$40-50k in lost generation",
          "Deployed Nav2 waypoint navigation reaching 95% goal success over 80 runs in cluttered indoor environments, retuning 41 parameters across 7 Nav2 servers (DWB critics, costmap inflation, progress/goal checkers, behavior server) to cut recovery-behavior triggers by 97% and halve goal tolerance (0.5 m to 0.25 m)",
          "Root-caused systematic corner-cutting to a DWB obstacle critic scaled ~500x too high (it sums cost over the whole trajectory) and moved clearance onto costmap inflation, using a logged one-parameter-per-run tuning method",
          "Integrated the full sensor stack on an NVIDIA Jetson AGX Orin (ConnectTech Rogue carrier, dual 10GbE): Ouster OS0-128 LiDAR over ethernet, RealSense D455 depth camera, IMU and wheel encoders fused through a robot_localization EKF, and an STM32F103RC Ackermann-drive base; rebuilt the TF tree to REP-105",
          "Tuned Cartographer 2D SLAM over 14 logged iterations, taking map quality from 1/5 to 5/5 (LiDAR-IMU tracking, submaps resized from 45 to 200 scans with matched pose-graph optimization, voxel filter 0.5 m to 0.2 m)",
          "Stopped silent LiDAR message loss and clock-drift costmap dropouts by raising CycloneDDS socket buffers to 30 MB (~150x the Linux default) and making the Orin a PTP grandmaster (ptp4l + phc2sys) so ROS and sensor timestamps share one clock",
          "Wrote RobotNav, a Python wrapper over Nav2's Simple Commander (go_to, multi-waypoint visit sweeps), so a detected radiation-source coordinate becomes a single autonomous-drive call"
        ]
      },
      {
        heading: "The LiDAR: Ouster OS0-128",
        intro: "The robot's main sensor, a spinning 360\u00b0 LiDAR (and yes, it's 128 channels).",
        bullets: [
          "128 vertical channels (beams), from a lineup sold in 32, 64 and 128",
          "Ultra-wide 90\u00b0 vertical field of view (+45\u00b0 to -45\u00b0) and a full 360\u00b0 horizontal sweep",
          "About 35 m range on a dark 10%-reflective target and 75 m on an 80% one (1024 columns at 10 Hz)",
          "Zero minimum range (configurable; set to 0 cm here so it sees right up next to the robot)",
          "Configurable horizontal resolution (columns per spin) and spin rate",
          "865 nm laser, built-in IMU, UDP over gigabit Ethernet, and IEEE 1588 PTP time sync (what lets the Orin act as the clock for it)"
        ]
      },
      {
        heading: "A debugging story",
        intro: "Heads up: the video below is only a semi-successful mapping run, and this is the story behind it. The Ouster sees in 3D, but SLAM and Nav2 work on a flat 2D scan, so a node slices a horizontal band out of the point cloud and flattens it. That band was landing too close to the ground: the floor got flattened into the scan as obstacles all around the robot (and when it sat too high, the robot could only see a ring at a distance with nothing inside it). I traced it to the slice being measured in the sensor's own frame, so every change in mount height moved it. Re-referencing it to the ground-based chassis frame, tuning the band to 0.30-0.45 m, and layering a crop box filter onto the scan (a box-shaped cutout around the robot that throws away its own body's returns, run before SLAM so those self-hits never get baked into the map) got a clean, accurate map for navigation."
      }
    ],
    photos: [
      { src: "/images/GeigerGuzzler/nav2_success_poster.jpg", video: "/images/GeigerGuzzler/nav2_success.mp4", caption: "Nav2 autonomous waypoint run in RViz (2x speed)" }
    ],
    chips: ["ROS 2", "Nav2", "Cartographer SLAM", "EKF Sensor Fusion", "NVIDIA Jetson AGX Orin", "Ouster LiDAR", "RealSense", "STM32", "CycloneDDS", "PTP", "Ackermann Drive"]
  },

  ix_carina_star: {
    title: "Carina Star",
    subtitle: "(a star that leads back to your car, and a Christmas present)",
    photos: CARINA_PHOTOS,
    sections: [
      {
        intro: "One of my close friends finds getting back to her car after a day out really annoying. Find My technically solves this, but she doesn't love the UI, and I didn't want her Christmas present to be another app to learn. People have used the North Star to find their way for centuries, so I made her a star that leads back to her car: a little 3D printed star with a round screen that shows an arrow, a distance, and a few words like \"turn left\" or \"go this way.\" Skip airtags and map...(Carina is a real constellation, and it also happens to start with \"car.\")"
      },
      {
        heading: "Did it work?",
        intro: "Gifted as a Christmas present!! (after passing three field tests: a Whole Foods run, a drive across town, and a walk around a neighborhood)"
      },
      {
        heading: "How it works",
        bullets: [
          "Tap the screen when you park, and the star saves the spot",
          "On the way back, GPS works out how far the car is and in which direction, the compass works out which way you're facing, and the arrow shows the difference: gold means turn, green means walk",
          "\"You made it\" only shows once you've actually left and come back",
          "Hold the screen for a second for the menu (battery, set compass, turn off). It sleeps after five minutes and wakes up on touch"
        ]
      },
      {
        heading: "The car unit",
        intro: "I kept asking myself what happens if you forget to tap, because I definitely would, or abandon the device altogether for sake of increased friction in habitual user experience. So there's a second piece, Carina Car: a tiny ESP32-C3 in a snap-together box that plugs into the car's USB port and sends out a Bluetooth signal five times a second while the car is on. When the car turns off, the signal stops, and the star saves the spot all by itself (and buzzes once, even with the screen off). If her USB port stays on after the engine, the star notices the signal getting weaker at walking speed and uses the last spot where it was strong."
      },
      {
        heading: "What's inside",
        bullets: [
          "Electronics: a Waveshare ESP32-S3 with a round 240 x 240 touchscreen, an M10 GPS, a SparkFun ICM-20948 9-axis IMU as the compass, a coin vibration motor on a MOSFET board, and a 1000 mAh LiPo that charges over USB-C",
          "Code: C++ (Arduino), with a pixel art UI, a hand-rolled GPS parser (UBX and NMEA), and a Kalman filter on the compass",
          "Case: a two-part star (about 107 x 103 x 30 mm) printed in clear PETG on my Elegoo Centauri Carbon, closed with three M3 screws, with a lanyard hole and \"Carina Star\" engraved on the side"
        ]
      },
      {
        heading: "The compass",
        bullets: [
          "Set compass: roll the star around in every direction once, and it fits an ellipsoid to the magnetic readings to cancel out its own motor, screws and battery",
          "A Kalman filter predicts each turn from the gyro, corrects it with gravity and the magnetic field, trusts each one less when it looks disturbed, and learns the gyro's drift",
          "Lay me flat, then stand me up: gravity tells it which way the star's top points. This replaced \"set north,\" because for something inspired by the North Star, it had one pretty ironic problem: you had to find north yourself to set it up"
        ]
      },
      {
        heading: "The Kalman filter",
        intro: "The first version pointed the arrow straight from the raw sensor readings, and on the drive across town it went all over the place. Walking shakes the accelerometer, the gyro slowly drifts, and every car, lamppost and phone nearby bends the magnetic field. Each sensor is wrong in its own way, so v7 lets them check each other. It's an error-state Kalman filter I wrote by hand in C++ (no libraries) that runs on every IMU reading:",
        bullets: [
          "What it tracks: six numbers. Three are tiny rotation errors in which way the star thinks is up and which way is north, and three are the gyro's drift on each axis, so it learns the gyro's bias as it goes instead of needing a calibration",
          "Predict: the gyro turns the star's idea of up and north, and the filter grows its own uncertainty to match (by a little for every second of rotation noise and bias wander)",
          "Correct with gravity: the accelerometer says where down is, but only counts for as much as it deserves. The more the reading strays from 1 g (walking, a bump), the less it's trusted, and past 0.4 g of shake it's ignored entirely",
          "Correct with the magnet: the magnetic field is only allowed to turn the compass, never tilt it, and it's trusted less the further its strength is from what calibration expects. More than 40% off and it's skipped entirely (and past 25% off, the screen warns \"metal nearby\")",
          "Knowing when it's wrong: if a steady magnet keeps disagreeing by more than 35° for 2.5 seconds, the filter assumes it's the one that's confused and loosens up so it can swing back. A hard knock that leaves it clearly tilted for half a second starts it over",
          "The chip's own low-pass filters (which the library leaves off) clean up the readings before they get there",
          "In simulation, heading error dropped from 1.1° to 0.3° held in a hand, and from 5.5° to 3.9° while walking. In real life the arrow went from twitchy to calm",
          "Bonus: a second, smaller Kalman filter smooths the GPS position, moving with the measured walking speed and correcting toward each reading. One GPS reading far off gets ignored, but four in a row means the filter is the one that's lost, so it starts over"
        ]
      },
      {
        heading: "Building it",
        intro: "Two weeks, start to finish, and a lot of it in the last three days.",
        bullets: [
          "I originally wanted local map data and real walking directions. An arrow and a distance turned out to be way simpler (and cuter), so the map got cut",
          "The screens went through several looks in a single day, from curved text and cute characters (too juvenile) to the pixel art star that stayed",
          "I realized two days before Christmas that I had never ordered the GPS. It showed up on Christmas Eve, got wired in that evening (inhaled plenty of solder smoke yum), and the star and car unit were talking by 11:30 PM",
          "Christmas Day: the M2 screw heads stripped and the compass solder joints kept failing, so the case went to v2.3 with M3 screws and the joints got redone",
          "The first drive across town broke too many times to count. It told me I'd reached my car about three seconds after I saved the spot, the arrow went all over the place, and one automatic save kept the old target 2.5 miles away. v7 fixed all of it: arrival needs leaving and coming back, the car spot is averaged for up to 45 seconds, the compass got its Kalman filter, and old trips can't leak into new ones"
        ]
      },
      {
        heading: "What I learned...",
        bullets: [
          "Design for the person, not the spec sheet! Every feature was weighed against \"would she ever have to think about this?\" That killed the map, the button, the slide switch and setting north",
          "Order the long-lead part first (looking at you, GPS)",
          "Test where it'll actually be used. The desk never showed the early arrival or the jumpy arrow, and one drive across town did",
          "Simulate what you can't easily repeat. Before v7 went on the star, I checked the compass filter and the car spot against simulated walks and 300 simulated drives, which cut the saved-spot error by more than half when the GPS has just switched on"
        ]
      }
    ],
    chips: ["ESP32-S3", "ESP32-C3", "C++", "GPS", "IMU", "Kalman Filter", "Bluetooth LE", "Pixel Art UI", "3D Printing", "Blender"]
  },

  ix_rombah: {
    title: "Rombah ('Rhomb-ah')",
    sections: [
      {
        heading: "My first robot (6th grade)",
        intro: "A knockoff Roomba, and a really janky one, built in my PLTW class, where we were allowed to \"destroy\" as much material as we wanted in the name of creative engineering.",
        bullets: [
          "Decapitated the revered shop broom and welded a VEX square shaft into it for the sweeper. The most exciting thing I could have done in 6th grade, and the thing that got me into design and mechanical engineering",
          "Bumpers made from hot glue and barbecue sticks",
          "Tracks made from hot glue (side note, thanks Mr. Centivany and Mr. Campbell)",
          "Fully autonomous and bumper-sensor activated, running code by my friend Sam (absolute whiz)",
          "Held together with a lot of duct tape"
        ]
      }
    ],
    photos: [
      { src: "/images/first_ever_robot.jpeg", caption: "Romba!" }
    ],
    chips: ["VEX", "PLTW", "Autonomous", "Bumper sensors"]
  },

  ix_grocery_getter: {
    title: "Grocery Getter",
    sections: [
      {
        intro: "Project manager, intake and flywheel lead, and upper chassis CAD (every mount and every four-bar part).",
        team: [
          { name: "Daniel", href: "https://www.linkedin.com/in/daniellucianoruiz/" },
          { name: "Yuri", href: "https://www.linkedin.com/in/yuriacauancarnino/" }
        ]
      },
      {
        heading: "The challenge",
        intro: "The robot had to survive three events: a terrain course (foam, sand, steps, printed terrain, and a water pit), a cone course picking up groceries into a basket within 6 minutes, and size-independent performance metrics (velocity in body lengths per second, cost of transport, and maximum payload). The groceries are deliberately mismatched: a raw egg, a 3D printed banana, foam corn, 3D printed bread, and a 200 g weighted apple. A grab strong enough for the apple can crush the egg. The robot had to start inside a 30 cm cube, and weight counted against us on every metric. It also had to show:",
        bullets: [
          "Non-traditional actuation",
          "A molded or cast part",
          "A custom PCB",
          "Two or more fabrication methods in the FRB Makerspace",
          "A machined part from the Wilson Center"
        ]
      },
      {
        heading: "Owned...",
        intro: "Project management and the intake (four-bar). On November 17 I broke the prompt and every requirement into a Jira backlog of 38 tickets, so each spec had a named owner and nothing would surface for the first time in the final report. I set the budget and build priorities, coordinated ordering across the team, and pushed open design decisions to a close. On the hardware side I owned the intake arm and flywheel subsystem, and I CADed the entire upper chassis: every mount and every part of the four-bar linkage that tilts the intake down to the floor and back up to the basket."
      },
      {
        heading: "How we got to the design",
        bullets: [
          "Ideation: Crazy 8s (24 ideas over three rounds: locomotion, manipulation, water) and a TRIZ pass that found five design contradictions. The main one was the strong grip the apple needs against the gentle grip the egg needs. We ranked concepts on weight, envelope length, grab reliability, and cost",
          "The pivot: our proposal was an amphibious rover with four 12 cm wheels, a sealed floating hull, and a granular jamming gripper, all designed around the water pit. Once we put weight and length first, that concept lost",
          "We switched to a tracked drive that handles foam, sand, steps, and printed terrain; one pneumatic intake arm with cast flywheels that can take all five objects with the same motion; and skipping water entirely to protect the electronics and save weight",
          "Drive: printed TPU treads on custom sprockets, belt-driven (18T pulley to 24T sprocket) by two 25D encoder gearmotors, on 3/8\" hex axles in flanged bearings",
          "Intake: a four-bar arm raised and lowered by a 3/4\" bore by 4\" stroke air cylinder, fed by a solenoid valve, air tank, and pump. Cast flywheels on their own motor pull food in, and the arm tilts down to grab off the ground"
        ]
      },
      {
        heading: "The intake and four-bar linkage",
        intro: "The intake went through three rounds: wedge and scoop shapes on a whiteboard (which set a 1 inch ground clearance for the intake lip), a tilting linkage sketch with a pneumatic cylinder chosen to drive it, and the final pneumatic four-bar with the flywheels on a separate motor.",
        bullets: [
          "The linkage geometry depends on stroke, so the arm couldn't be locked until the cylinder was chosen. We settled on 4\" of stroke, and I built the four-bar around it, targeting a 3 inch drop-off height into the basket",
          "Giving the flywheel its own motor (decided November 19) decoupled spinning the wheels from moving the arm, which simplified the linkage and the controls",
          "Why a four-bar: a single pivot swings the intake through a plain arc, so its angle to the floor changes as it lifts. A four-bar couples that angle to the arm's position, so the intake tilts down to grab off the floor and comes back up to the basket in one cylinder stroke",
          "The intake only rocks between the floor and the basket, with the cylinder's stroke setting both end stops, so the linkage runs as a piston-driven rocker, with the transmission angle kept away from 0° and 180° across the stroke to stay out of toggle",
          "Cylinder force: bore area = π(0.75 in / 2)² = 0.442 in² (285 mm²), so every 10 psi of supply gives about 4.4 lbf (19.7 N) of push. The heaviest object, the 200 g apple, weighs 1.96 N, lifted along with the intake, flywheels, and flywheel motor at the arm's worst-case angle"
        ]
      },
      {
        heading: "Building it",
        bullets: [
          "Molding and casting: flywheels cast in 3D printed molds",
          "3D printing: PLA, PETG, and TPU parts on Bambu A1, A1 mini, and P2S printers in the FRB Makerspace",
          "Laser cutting: baseplate. Machining: 3/8\" steel hex shaft with tapped ends, made in the Wilson Center",
          "Tolerancing for print: sprocket bearing pockets about 0.002 in undersize for a press fit, flanged bearing pockets deepened so the flange seats square, and pulley bores opened up for set screw retention",
          "Pneumatics: cylinder, solenoid valve, air tank, pump, 1/4\" tubing, M5 and 1/8\" NPT fittings. Electronics: custom control board for the drive motors, pneumatics, and servos",
          "Budget: $239.70 of a $240 budget, most of it on pneumatics",
          "Process: Jira Scrum board with three sprints. We closed 10 of 38 tickets in the first 4 days. Each ticket had one assignee, a subsystem field, and labels (purchase, print, machine, test, decision)"
        ]
      },
      {
        heading: "What I learned...",
        bullets: [
          "Constraints should pick the concept. Our first concept was designed around the hardest obstacle, the water. Ranking on weight and length instead changed the whole robot, for the better",
          "Lock the dependencies first. The four-bar could not be finished until stroke length was fixed. Next time I would make the actuator purchase a ticket that blocks design, and close it in week one",
          "Decouple where you can. Moving the flywheel onto its own motor removed a whole set of linkage and control problems",
          "Print for the fit, not the nominal",
          "Leave integration time for the riskiest subsystem. Pneumatics had the most parts and the longest supply chain, and it was the piece that ran out of time",
          "Make the board the source of truth. Every spec in Jira with one owner meant every requirement had someone accountable for it"
        ]
      },
      {
        heading: "Where I would take it next",
        bullets: [
          "Finish and test the full pneumatic loop (pump, tank, solenoid, cylinder) and tune the cycle time",
          "Add the water event back with a sealed electronics bay once the core robot is reliable"
        ]
      }
    ],
    photos: [
      { src: "/images/GroceryGetter/CAD_walkthrough.jpeg", caption: "CAD Walkthrough" },
      { src: "/images/GroceryGetter/four_bar.jpeg", caption: "Four-Bar" },
      { src: "/images/GroceryGetter/terrain_traversal_poster.jpg", video: "/images/GroceryGetter/terrain_traversal.mp4", caption: "Terrain Traversal" },
      { src: "/images/GroceryGetter/object_pickup.jpeg", caption: "Object Pickup" },
      { src: "/images/GroceryGetter/hardly_working.jpeg", caption: "or Hardly Working" },
      { src: "/images/GroceryGetter/devious_lick.jpeg", caption: "Devious Lick" },
      { src: "/images/GroceryGetter/clanker.jpeg", caption: "Clanker" },
      { src: "/images/GroceryGetter/pizzabot.jpeg", caption: "Pizzabot" }
    ],
    chips: ["Project Management", "Four-Bar Linkage", "Pneumatics", "CAD", "Tracked Drivetrain", "Mold Making & Casting", "FDM 3D Printing", "Machining", "Jira Scrum", "TRIZ"]
  },

  ix_toolbench: {
    title: "'So... What Even is Robotics'",
    subtitle: "(Dev Skills, Tools & Core Competencies)",
    skillGraph: true, // draws the skill graph on the clipboard (SkillGraph.jsx, data in skills.js)
    sections: [
      {
        heading: "Programming Languages",
        bullets: [
          "C / C++ - Embedded systems, robotics, performance-critical applications",
          "Python - Data analysis, scripting, rapid prototyping",
          "Bash - System automation and scripting",
          "JavaScript - Web development and real-time data visualization",
          "Julia - Numerical computing and robotics simulation",
          "MATLAB - Control systems and algorithm development"
        ]
      },
      {
        heading: "Frameworks & Libraries",
        bullets: [
          "ROS2 - Robot Operating System for distributed robotics applications",
          "scikit-learn - Machine learning and data analysis",
          "NumPy - Numerical computing and array operations",
          "OpenCV - Computer vision and image processing",
          "Flask - Web application development"
        ]
      },
      {
        heading: "Tools & Platforms",
        bullets: [
          "Docker - Containerization and deployment",
          "AWS (S3, IoT Core) - Cloud services and data management",
          "Yocto Linux - Custom embedded Linux distributions",
          "Fusion360 - CAD and mechanical design",
          "Blender - 3D modeling and visualization",
          "Git - Version control and collaboration"
        ]
      },
      {
        heading: "Core Competencies",
        bullets: [
          "Embedded Linux development and multithreading",
          "SLAM, localization, and path planning algorithms",
          "Real-time systems and safety-critical software",
          "Cloud infrastructure (AWS IoT, MQTT, S3)",
          "Computer vision and sensor fusion",
          "CAD and mechanical design"
        ]
      }
    ],
    chips: [
      "C++",
      "Python",
      "ROS2",
      "AWS",
      "Docker",
      "Embedded Linux",
      "OpenCV",
      "CAD"
    ]
  },

  ix_progress_plant: {
    title: "Budding Projects",
    sections: [
      {
        heading: "Currently Cultivating",
        bullets: [
          "This 3D portfolio — always iterating, adding new ideas that come to mind. New projects to come to populate the project shelf!",
          "Incoming full stack robotics project incoming. Something to do with 42."
        ]
      },
      {
        heading: "Future Interests",
        bullets: [
          "Advanced robotic manipulation and control systems for complex tasks",
          "Real-time embedded systems optimization and safety-critical software",
          "Multi-robot coordination and swarm robotics",
          "Autonomous navigation in unstructured environments"
        ]
      },
      {
        heading: "Technologies I'd Love to Explore",
        bullets: [
          "Reinforcement learning... if GPU prices weren't diabolical as of now",
          "Deep learning for robotics perception and planning",
          "Novel sensor fusion techniques for robust state estimation"
        ]
      }
    ],
  },

  ix_frames: {
    title: "Photo Gallery",
    sections: [
      {
        heading: "Yulei Archive",
        intro: "Every photo from around the machine shop - robots, builds, bloopers, and the occasional guitar."
      }
    ],
    // Shown in sections, in this order. Arrow keys / swiping step through all of them.
    photoGroups: [
      {
        name: "Me",
        photos: [
          { src: "/images/Bio/new_bio.jpeg", caption: "Me and Grocery Getter" },
          { src: "/images/Bio/bio_new.png", caption: "Bums on the Couch" },
          { src: "/images/Bio/WinnieYao.jpeg", caption: "Ft. Winnie Yao" },
          { src: "/images/OtherMoves/Other/gatekeepin_this_spot.jpeg", caption: "Yum..." },
          { src: "/images/Bio/gross_fish.jpeg", caption: "Fish Whisperah" },
          { src: "/images/OtherMoves/Other/beloved_fish_bowl.jpeg", caption: "Beloved Fish Bowl" },
          { src: "/images/Bio/fish_bowl.jpeg", caption: "Painting the beloved fish bowl" },
          { src: "/images/Bio/winnie.jpeg", caption: "Winnie" },
          { src: "/images/umich_pied_piper.png", caption: "telling my kids this was the pied piper on umich campus" }
        ]
      },
      {
        name: "Robotics Department",
        photos: [
          { src: "/images/robotics_department/me_and_anandi_hosting_companies.jpeg", caption: "Me and Anandi hosting companies for the department" },
          { src: "/images/robotics_department/halloween_in_the_robotics_building_window.jpeg", caption: "Halloween: something lurking behind the Rehabilitation Lab glass" },
          { src: "/images/robotics_department/clash_of_clans_on_the_atrium_screen.jpeg", caption: "Clash of Clans on the atrium's big screen" },
          { src: "/images/robotics_department/turkeys_outside_the_robotics_building.jpeg", caption: "The resident turkeys outside the Robotics Building" },
          { src: "/images/robotics_department/turkey_by_the_m_air_drone_cage.jpeg", caption: "Turkey by the M-Air drone cage" },
          { src: "/images/robotics_department/m_air_drone_cage.jpeg", caption: "M-Air, the outdoor drone cage" },
          { src: "/images/robotics_department/robotics_garden_steps.jpeg", caption: "The garden steps in the fall" },
          { src: "/images/robotics_department/robotics_garden_fall_colors.jpeg", caption: "Fall colors around the Robotics Building" }
        ]
      },
      {
        name: "With Friends Magazine",
        photos: [
          { src: "/images/OtherMoves/WithFriendsMagazine/0DCD1E19-90E8-4141-9638-2065E2278246_1_105_c.jpeg", caption: "Article: Left Right - With Friends magazine" },
          { src: "/images/OtherMoves/WithFriendsMagazine/40B559C7-755D-42A2-A22D-595E4DB0FBCD_1_105_c.jpeg", caption: "With Friends - Pipe Dream issue" },
          { src: "/images/OtherMoves/WithFriendsMagazine/56D7E94B-CADD-4526-9B11-4213B04E9E58_1_105_c.jpeg", caption: "Pipe Dream zine and stickers" }
        ]
      },
      {
        name: "Carina Star",
        photos: CARINA_PHOTOS
      },
      {
        name: "Geiger Guzzler (H3D)",
        photos: [
          { src: "/images/GeigerGuzzler/nav2_success_poster.jpg", video: "/images/GeigerGuzzler/nav2_success.mp4", caption: "Nav2 autonomous waypoint run in RViz (2x speed)" }
        ]
      },
      {
        name: "FRC Team 3322",
        photos: [
          { src: "/images/FRC3322/cover_img.jpg", caption: "FRC 3322" },
          { src: "/images/FRC3322/captains.jpeg", caption: "Team Captains" },
          { src: "/images/FRC3322/comp_photo.jpeg", caption: "Comp Photo" },
          { src: "/images/FRC3322/robot_105lbs.jpeg", caption: "Robot (105 lbs)" },
          { src: "/images/FRC3322/banner_unveiling_poster.jpg", video: "/images/FRC3322/banner_unveiling.mp4", caption: "Banner Unveiling" },
          { src: "/images/FRC3322/comp_ready.jpeg", caption: "Competition Ready" },
          { src: "/images/FRC3322/2021_bot.jpeg", caption: "2021 Robot" },
          { src: "/images/FRC3322/build.jpeg", caption: "Build Session" },
          { src: "/images/FRC3322/build_2.jpeg", caption: "Build Session 2" },
          { src: "/images/FRC3322/testing.png", caption: "Robot Testing" },
          { src: "/images/FRC3322/pit_ready.jpeg", caption: "Pit Ready" },
          { src: "/images/FRC3322/pit_inspection_passed.jpeg", caption: "Inspection Passed" },
          { src: "/images/FRC3322/pit_activities.jpg", caption: "Pit Activities" },
          { src: "/images/FRC3322/wines_demo.jpeg", caption: "Wine's Demo" },
          { src: "/images/FRC3322/prototying_hs_rob.JPG", caption: "Prototyping" },
          { src: "/images/FRC3322/testing_prototype.jpg", caption: "Prototype Testing" }
        ]
      },
      {
        name: "SLAM & Perception",
        photos: [
          { src: "/images/SlamAndPerception/high_fidelity_slam.png", caption: "High-Fidelity SLAM" },
          { src: "/images/SlamAndPerception/map.png", caption: "Occupancy Grid Map" },
          { src: "/images/SlamAndPerception/particle_detection.png", caption: "Particle Filter Detection" },
          { src: "/images/SlamAndPerception/SLAM_pose_particle_particle_filter.png", caption: "SLAM Pose & Particles" },
          { src: "/images/SlamAndPerception/checkerboard_detection.png", caption: "Camera Calibration" },
          { src: "/images/SlamAndPerception/frontiers.png", caption: "Frontier Detection" },
          { src: "/images/SlamAndPerception/perception_and_mapping_casualty.png", caption: "Perception & Mapping Blooper" },
          { src: "/images/SlamAndPerception/mbot_break_dance_poster.jpg", video: "/images/SlamAndPerception/mbot_break_dance.mp4", caption: "MBot break dancing" }
        ]
      },
      {
        name: "Amazon Robotics",
        photos: [
          { src: "/images/AmazonRobotics/goofy_AR_activity.JPG", caption: "AR Activity" },
          { src: "/images/AmazonRobotics/goofy_ar.JPG", caption: "Joy of 6 DOF Robot Arm + White Board Marker" },
          { src: "/images/AmazonRobotics/AR_Activity.png", caption: "EE Lab Camera..." }
        ]
      },
      {
        name: "Boeing (Simulation Research Intern)",
        photos: [
          { src: "/images/BoeingSimulationIntern/robotics_lab_workcells.jpeg", caption: "The robotics lab and its workcells" },
          { src: "/images/HSR/HSR_BRG.png", caption: "Toyota HSR (Human Support Robot), one of the robots I built a digital twin of" }
        ]
      },
      {
        name: "Other Robots",
        photos: [
          { src: "/images/first_ever_robot.jpeg", caption: "Rombah (Knockoff iRobot Roomba): My First Ever Robot from 6th Grade" }
        ]
      },
      {
        name: "This Site",
        photos: [
          { src: "/images/Portfolio/rev1_prototype_fusion.png", caption: "Rev 1 prototype in Fusion 360" },
          { src: "/images/Portfolio/sketch_ideation.jpeg", caption: "Rev 2: the first sketch" },
          { src: "/images/Portfolio/rev2_prototype_fusion.png", caption: "Rev 2 prototype in Fusion 360" },
          { src: "/images/Portfolio/updated_model_blender_final_render.png", caption: "Machine Shop - First Render" },
          { src: "/images/Portfolio/nuked_robot_cad.png", caption: "Nuked Robot CAD" }
        ]
      }
    ],
    chips: [
      "Photography",
      "Memories"
    ]
  },

};
