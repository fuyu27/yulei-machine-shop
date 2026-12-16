// Skill graph data, shown as a hologram on the Dev Skills, Tools & Core Competencies panel (ix_toolbench).
// lv: 1 aware, 2 used it, 3 comfortable, 4 strong, 5 expert, 0 not rated.
// used: ids from items that the skill was used in. color = site accent, ink = darker shade for the paper.
const SKILL_GRAPH = {
  // groups: the second level of the tree (discipline -> group -> skill). Group
  // names are kept short so they fit as labels on the tree. An optional third
  // entry is a shorter name for the small phone wheel.
  disciplines: [
    { id: "sw", ink: "#1A9FE0",   name: "Software",           color: "#20BEFF",
      groups: [["lang", "Languages"], ["build", "Build, test & debug", "Build & debug"], ["infra", "Cloud & containers", "Cloud"], ["libs", "Libraries"], ["web", "Web & 3D"], ["cs", "CS fundamentals", "CS basics"]] },
    { id: "rob", ink: "#EE5B55",  name: "Robotics & Autonomy", color: "#FF6F69",
      groups: [["mw", "ROS & middleware", "ROS"], ["map", "Localization & mapping", "Localization"], ["nav", "Planning & navigation", "Planning"], ["perc", "Perception"], ["sim", "Simulation"]] },
    { id: "emb", ink: "#25AEBB",  name: "Embedded & Electrical", color: "#82E3EC",
      groups: [["esw", "Embedded software", "Embedded SW"], ["hw", "Compute platforms", "Compute"], ["sens", "Sensors"], ["net", "Comms & networking", "Comms"], ["dig", "Digital design", "Digital"]] },
    { id: "mech", ink: "#E2AE1F", name: "Mechanical & Design", color: "#FFE07A",
      groups: [["cad", "CAD & modeling", "CAD"], ["fab", "Fabrication"], ["mechs", "Mechanisms"], ["proc", "Design process", "Process"]] },
    { id: "lead", ink: "#8A5F45", name: "Leadership",          color: "#D9A982",
      groups: [["teach", "Teaching"], ["teams", "Leading teams", "Teams"]] }
  ],
  items: [
    { id: "h3d",      kind: "exp",  name: "H3D",              sub: "Autonomous radiation-mapping UGV", when: "2026" },
    { id: "boeing",   kind: "exp",  name: "Boeing",           sub: "Isaac Sim digital twins",          when: "2026" },
    { id: "amazon",   kind: "exp",  name: "Amazon Robotics",  sub: "Embedded telemetry pipeline",      when: "2025" },
    { id: "stirling", kind: "exp",  name: "Stirling Research", sub: "EVA heart-rate wearable",         when: "2024" },
    { id: "grocery",  kind: "proj", name: "Grocery Getter",   sub: "Tracked robot with a pneumatic four-bar intake", when: "2026" },
    { id: "mbot",     kind: "proj", name: "MBot",             sub: "Hand-written SLAM and A* planning", when: "2025" },
    { id: "site",     kind: "proj", name: "Machine Shop site", sub: "3D portfolio in three.js",        when: "2024" },
    { id: "frc",      kind: "exp",  name: "FRC 3322",         sub: "Captain, CAD and build",            when: "HS" },
    { id: "rob201",   kind: "exp",  name: "ROB 201",          sub: "Lead Instructional Assistant",      when: "2024" },
    { id: "rsc",      kind: "exp",  name: "Robotics Student Council", sub: "Professional Development Chair, University of Michigan Robotics Institute" }
  ],
  // g: the skill's group within its discipline (see disciplines[].groups).
  skills: [
    // Software
    { id: "cpp",    name: "C++",            d: "sw", g: "lang",  lv: 5, used: ["amazon", "mbot", "h3d"] },
    { id: "c",      name: "C",              d: "sw", g: "lang",  lv: 4, used: ["amazon"] },
    { id: "py",     name: "Python",         d: "sw", g: "lang",  lv: 4, used: ["h3d", "boeing", "mbot"] },
    { id: "js",     name: "JavaScript",     d: "sw", g: "lang",  lv: 3, used: ["stirling", "site"] },
    { id: "bash",   name: "Bash",           d: "sw", g: "lang",  lv: 3, used: ["h3d", "amazon"] },
    { id: "julia",  name: "Julia",          d: "sw", g: "lang",  lv: 3, used: ["rob201"] },
    { id: "matlab", name: "MATLAB",         d: "sw", g: "lang",  lv: 2, used: [] },
    { id: "cmake",  name: "CMake",          d: "sw", g: "build", lv: 4, used: ["amazon", "mbot"] },
    { id: "gdb",    name: "GDB",            d: "sw", g: "build", lv: 4, used: ["amazon"] },
    { id: "git",    name: "Git",            d: "sw", g: "build", lv: 4, used: ["site", "amazon", "mbot"] },
    { id: "gtest",  name: "Google Test",    d: "sw", g: "build", lv: 3, used: ["amazon"] },
    { id: "docker", name: "Docker",         d: "sw", g: "infra", lv: 4, used: ["boeing", "h3d"] },
    { id: "aws",    name: "AWS IoT / S3",   d: "sw", g: "infra", lv: 3, used: ["amazon"] },
    { id: "opencv", name: "OpenCV",         d: "sw", g: "libs",  lv: 3, used: [] },
    { id: "numpy",  name: "NumPy",          d: "sw", g: "libs",  lv: 3, used: [] },
    { id: "sklearn", name: "scikit-learn",  d: "sw", g: "libs",  lv: 2, used: [] },
    { id: "flask",  name: "Flask",          d: "sw", g: "libs",  lv: 2, used: [] },
    { id: "react",  name: "React",          d: "sw", g: "web",   lv: 3, used: ["site"] },
    { id: "three",  name: "three.js",       d: "sw", g: "web",   lv: 3, used: ["site"] },
    { id: "dsa",    name: "Data Structures & Algorithms", d: "sw", g: "cs", lv: 4, used: ["mbot"] },
    { id: "mt",     name: "Multithreading", d: "sw", g: "cs",    lv: 4, used: ["amazon"] },
    { id: "rt",     name: "Real-time systems", d: "sw", g: "cs", lv: 3, used: ["amazon", "mbot"] },
    // Robotics
    { id: "ros2",   name: "ROS2",           d: "rob", g: "mw",   lv: 5, used: ["h3d", "mbot"] },
    { id: "dds",    name: "Cyclone DDS",    d: "rob", g: "mw",   lv: 4, used: ["h3d"] },
    { id: "tf",     name: "TF trees",       d: "rob", g: "mw",   lv: 4, used: ["h3d"] },
    { id: "bags",   name: "Rosbag debugging", d: "rob", g: "mw", lv: 4, used: ["h3d", "mbot"] },
    { id: "slam",   name: "SLAM (particle filter)", d: "rob", g: "map", lv: 4, used: ["mbot", "h3d"] },
    { id: "ogrid",  name: "Occupancy grids", d: "rob", g: "map", lv: 4, used: ["mbot"] },
    { id: "fusion", name: "Sensor fusion",  d: "rob", g: "map",  lv: 4, used: ["h3d"] },
    { id: "carto",  name: "Cartographer",   d: "rob", g: "map",  lv: 3, used: ["h3d"] },
    { id: "slamtb", name: "Slam Toolbox",   d: "rob", g: "map",  lv: 3, used: ["h3d", "mbot"] },
    { id: "nav2",   name: "Nav2",           d: "rob", g: "nav",  lv: 5, used: ["h3d"] },
    { id: "astar",  name: "A* planning",    d: "rob", g: "nav",  lv: 4, used: ["mbot"] },
    { id: "costmap", name: "Costmap & planner tuning", d: "rob", g: "nav", lv: 4, used: ["h3d"] },
    { id: "frontier", name: "Frontier exploration", d: "rob", g: "nav", lv: 3, used: ["mbot"] },
    { id: "cv",     name: "Computer vision", d: "rob", g: "perc", lv: 3, used: ["mbot"] },
    { id: "calib",  name: "Camera calibration", d: "rob", g: "perc", lv: 3, used: ["mbot"] },
    { id: "april",  name: "AprilTag detection", d: "rob", g: "perc", lv: 3, used: ["mbot"] },
    { id: "isaac",  name: "Isaac Sim",      d: "rob", g: "sim",  lv: 3, used: ["boeing"] },
    { id: "twin",   name: "Digital twins",  d: "rob", g: "sim",  lv: 3, used: ["boeing"] },
    { id: "dyn",    name: "Dynamics & simulation", d: "rob", g: "sim", lv: 3, used: ["boeing"] },
    // Embedded / electrical
    { id: "elinux", name: "Embedded Linux", d: "emb", g: "esw",  lv: 4, used: ["amazon", "h3d"] },
    { id: "dbus",   name: "D-Bus / IPC",    d: "emb", g: "esw",  lv: 4, used: ["amazon"] },
    { id: "safety", name: "Safety-critical software", d: "emb", g: "esw", lv: 3, used: ["amazon"] },
    { id: "rtos",   name: "FreeRTOS",       d: "emb", g: "esw",  lv: 3, used: [] },
    { id: "yocto",  name: "Yocto",          d: "emb", g: "esw",  lv: 2, used: ["amazon"] },
    { id: "jetson", name: "Jetson AGX Orin", d: "emb", g: "hw",  lv: 4, used: ["h3d"] },
    { id: "stm32",  name: "STM32",          d: "emb", g: "hw",   lv: 3, used: ["h3d"] },
    { id: "rpi",    name: "Raspberry Pi",   d: "emb", g: "hw",   lv: 3, used: ["mbot"] },
    { id: "ble",    name: "BLE / nRF52840", d: "emb", g: "hw",   lv: 2, used: ["stirling"] },
    { id: "lidar",  name: "LiDAR (Ouster)", d: "emb", g: "sens", lv: 4, used: ["h3d", "mbot"] },
    { id: "rs",     name: "RealSense depth", d: "emb", g: "sens", lv: 3, used: ["h3d"] },
    { id: "mqtt",   name: "MQTT",           d: "emb", g: "net",  lv: 4, used: ["amazon"] },
    { id: "net",    name: "Ethernet, NTP, Wi-Fi", d: "emb", g: "net", lv: 3, used: ["h3d", "amazon"] },
    { id: "arch",   name: "Computer architecture", d: "emb", g: "dig", lv: 3, used: [] },
    { id: "logic",  name: "Digital logic",  d: "emb", g: "dig",  lv: 2, used: [] },
    { id: "verilog", name: "Verilog",       d: "emb", g: "dig",  lv: 2, used: [] },
    { id: "riscv",  name: "RISC-V assembly", d: "emb", g: "dig", lv: 2, used: [] },
    // Mechanical
    { id: "f360",   name: "Fusion 360",     d: "mech", g: "cad",  lv: 4, used: ["frc", "site", "grocery"] },
    { id: "blender", name: "Blender",       d: "mech", g: "cad",  lv: 3, used: ["site"] },
    { id: "machining", name: "Machining",   d: "mech", g: "fab",  lv: 3, used: ["frc", "grocery"] },
    { id: "mfg",    name: "Manufacturing",  d: "mech", g: "fab",  lv: 3, used: ["frc", "grocery"] },
    { id: "fdm",    name: "3D printing (FDM)", d: "mech", g: "fab", lv: 3, used: ["grocery"] },
    { id: "laser",  name: "Laser cutting",  d: "mech", g: "fab",  lv: 2, used: ["grocery"] },
    { id: "cast",   name: "Mold making & casting", d: "mech", g: "fab", lv: 2, used: ["grocery"] },
    { id: "linkage", name: "Four-bar linkages", d: "mech", g: "mechs", lv: 3, used: ["grocery"] },
    { id: "pneu",   name: "Pneumatics",     d: "mech", g: "mechs", lv: 3, used: ["grocery"] },
    { id: "tracks", name: "Tracked drivetrains", d: "mech", g: "mechs", lv: 2, used: ["grocery"] },
    { id: "proto",  name: "Prototyping",    d: "mech", g: "proc", lv: 4, used: ["frc", "grocery"] },
    { id: "tol",    name: "Print tolerancing", d: "mech", g: "proc", lv: 3, used: ["grocery"] },
    { id: "triz",   name: "TRIZ & concept selection", d: "mech", g: "proc", lv: 2, used: ["grocery"] },
    // Leadership
    { id: "teach",  name: "Teaching",       d: "lead", g: "teach", lv: 4, used: ["rob201"] },
    { id: "mentor", name: "Mentorship",     d: "lead", g: "teach", lv: 4, used: ["frc", "rob201"] },
    { id: "capt",   name: "Team leadership", d: "lead", g: "teams", lv: 4, used: ["frc", "h3d", "rsc"] },
    { id: "pm",     name: "Project management", d: "lead", g: "teams", lv: 3, used: ["frc", "h3d", "rsc", "grocery"] },
    { id: "jira",   name: "Jira / Scrum",   d: "lead", g: "teams", lv: 3, used: ["grocery"] }
  ]
};

export default SKILL_GRAPH;
