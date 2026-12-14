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
  ix_current_read: "Currently Reading",
  ix_toolbench: "Dev Skills & Tools",
  ix_progress_plant: "Budding Projects",
  ix_frames: "Photo Gallery",
  ix_magazines: "With Friends Magazine"
};

export const CONTENT = {
  ix_yuleibot: {
    title: "Hi, I'm Yulei (yoo-lay) :)",
    headshot: "/images/Bio/bio_new_headshot.jpg",
    photos: [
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
        caption: ""
      }
    ],
    sections: [
      {
        intro: "Robotics Software Engineer · Professional Development Chair, UMich Robotics Institute Robotics Student Council"
      },
      {
        heading: "About Me",
        intro: "I'm currently a junior at the University of Michigan studying Robotics Engineering and Computer Science, graduating in May 2027.",
        bullets: [
          "I'm interested in novel topics (robots I guess...), and everything that comes with the territory (SLAM/perception, design, and mostly middleware (torture))",
          "I enjoy indulging in challenging problems, whether it be stalking research papers, tinkering with \"jank\" (favorite FRC term) robots, or experimenting with relevant software",
          "Some of my favorite projects I keep private (be moving on the dl) or are NDA altogether, but I'm always excited to share what I can about my work in robotics and embedded systems. Hate to admit it, but I apparently still (secretly) enjoy CADing in my retirement as a design team member on my FRC team.",
          "Outside of robotics, I play electric guitar (mediocre-ly) and would like to pick up drums soon (if Facebook Marketplace allows...). I love messing around with artistic mediums in my free time, tattooing being the next."
        ]
      },
      {
        heading: "Contact",
        bullets: [
          "Website: yulei-machine-shop.com",
          "Email: yuleifu@umich.edu",
          "LinkedIn: linkedin.com/in/yulei-fu"
        ]
      },
      {
        heading: "Credits",
        bullets: [
          "HDRI environment (\"Studio Small 09\") courtesy of Poly Haven, CC0",
          "Site code licensed MIT — see the LICENSE file in the repo"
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
        intro: "Each item on this shelf represents a chapter of my work — the MBot covers SLAM & perception, the circuit board covers my embedded systems experience, and the trophy covers FIRST Robotics. Click them individually for the full story. Below are the projects that don't live on the shelf (yet).",
        bullets: []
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
      },
      {
        heading: "Interactive 3D Portfolio Website (React, Three.js)",
        subheading: "Dec 2024 | Personal Project",
        bullets: [
          "Built an immersive 3D portfolio using React and Three.js, transforming traditional resume into an explorable virtual machine shop",
          "Implemented object-based navigation system with raycasting for interactive resume sections, hover effects, and smooth animations",
          "Integrated custom 3D models created in Blender (305MB GLB file) with Git LFS for version control",
          "Designed responsive UI components including contact forms, animated social buttons, and tutorial overlays for optimal UX"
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
        heading: "Radiation Mapping SLAM (Current)",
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
      { src: "/images/SlamAndPerception/perception_and_mapping_casualty.png", caption: "Perception & Mapping Blooper" }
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
      { src: "/images/FRC3322/comp_photo.jpeg", caption: "" },
      { src: "/images/FRC3322/robot_105lbs.jpeg", caption: "" },
      { src: "/images/FRC3322/banner_unveiling_poster.jpg", video: "/images/FRC3322/banner_unveiling.mp4", caption: "" },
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
    title: "With Friends Magazine",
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

  ix_rombah: {
    title: "Rombah",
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
      { src: "/images/first_ever_robot.jpeg", caption: "" }
    ],
    chips: ["VEX", "PLTW", "Autonomous", "Bumper sensors"]
  },

  ix_grocery_getter: {
    title: "Grocery Getter",
    sections: [
      {
        heading: "",
        intro: "",
        bullets: []
      }
    ],
    photos: [],
    chips: []
  },

  ix_toolbench: {
    title: "Dev Skills, Tools & Core Competencies",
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
        heading: "Currently Growing",
        bullets: [
          "Radiation mapping SLAM — fusing radiation sensing into spatial maps",
          "This 3D portfolio itself — remodeled scene, new interactions, and a photo gallery on the way"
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
          "Advanced control theory and model predictive control",
          "Deep learning for robotics perception and planning",
          "Hardware acceleration (FPGAs, custom ASICs) for real-time processing",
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
          { src: "/images/Bio/2025headshot.jpeg", caption: "2025 Headshot" },
          { src: "/images/Bio/bio_new.png", caption: "Bums on the Couch" },
          { src: "/images/Bio/WinnieYao.jpeg", caption: "Ft. Winnie Yao" },
          { src: "/images/OtherMoves/Other/gatekeepin_this_spot.jpeg", caption: "Yum..." },
          { src: "/images/Bio/gross_fish.jpeg", caption: "Fish Whisperah" },
          { src: "/images/OtherMoves/Other/beloved_fish_bowl.jpeg", caption: "Beloved Fish Bowl" },
          { src: "/images/umich_pied_piper.png", caption: "telling my kids this was the pied piper on umich campus" }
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
        name: "FRC Team 3322",
        photos: [
          { src: "/images/FRC3322/cover_img.jpg", caption: "FRC 3322" },
          { src: "/images/FRC3322/captains.jpeg", caption: "Team Captains" },
          { src: "/images/FRC3322/comp_photo.jpeg", caption: "" },
          { src: "/images/FRC3322/robot_105lbs.jpeg", caption: "" },
          { src: "/images/FRC3322/banner_unveiling_poster.jpg", video: "/images/FRC3322/banner_unveiling.mp4", caption: "" },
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
          { src: "/images/SlamAndPerception/perception_and_mapping_casualty.png", caption: "Perception & Mapping Blooper" }
        ]
      },
      {
        name: "AR",
        photos: [
          { src: "/images/AR/goofy_AR_activity.JPG", caption: "AR Activity" },
          { src: "/images/AR/goofy_ar.JPG", caption: "Joy of 6 DOF Robot Arm + White Board Marker" },
          { src: "/images/AR/AR_Activity.png", caption: "EE Lab Camera..." }
        ]
      },
      {
        name: "Other Robots",
        photos: [
          { src: "/images/first_ever_robot.jpeg", caption: "Rombah (Knockoff iRobot Roomba): My First Ever Robot from 6th Grade" },
          { src: "/images/HSR/HSR_BRG.png", caption: "Toyota HSR (Human Support Robot)" }
        ]
      },
      {
        name: "This Site",
        photos: [
          { src: "/images/Portfolio/updated_model_blender_final_render.png", caption: "Machine Shop - Final Render" },
          { src: "/images/Portfolio/fusion_prototype.png", caption: "Fusion Prototype" },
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
