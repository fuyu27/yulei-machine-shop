// Skill graph data, shown as a hologram on the Dev Skills, Tools & Core Competencies panel (ix_toolbench).
// lv: 1 aware, 2 used it, 3 comfortable, 4 strong, 5 expert, 0 not rated.
// used: ids from items that the skill was used in. color = site accent, ink = darker shade for the paper.
const SKILL_GRAPH = {
  disciplines: [
    { id: "sw", ink: "#1A9FE0",   name: "Software",           color: "#20BEFF" },
    { id: "rob", ink: "#EE5B55",  name: "Robotics & Autonomy", color: "#FF6F69" },
    { id: "emb", ink: "#25AEBB",  name: "Embedded & Electrical", color: "#82E3EC" },
    { id: "mech", ink: "#E2AE1F", name: "Mechanical & Design", color: "#FFE07A" },
    { id: "lead", ink: "#8A5F45", name: "Leadership",          color: "#D9A982" }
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
  skills: [
    // Software
    { id: "cpp",    name: "C++",            d: "sw",  lv: 5, used: ["amazon", "mbot", "h3d"] },
    { id: "c",      name: "C",              d: "sw",  lv: 4, used: ["amazon"] },
    { id: "py",     name: "Python",         d: "sw",  lv: 4, used: ["h3d", "boeing", "mbot"] },
    { id: "js",     name: "JavaScript",     d: "sw",  lv: 3, used: ["stirling", "site"] },
    { id: "react",  name: "React",          d: "sw",  lv: 3, used: ["site"] },
    { id: "three",  name: "three.js",       d: "sw",  lv: 3, used: ["site"] },
    { id: "bash",   name: "Bash",           d: "sw",  lv: 3, used: ["h3d", "amazon"] },
    { id: "cmake",  name: "CMake",          d: "sw",  lv: 4, used: ["amazon", "mbot"] },
    { id: "gtest",  name: "Google Test",    d: "sw",  lv: 3, used: ["amazon"] },
    { id: "gdb",    name: "GDB",            d: "sw",  lv: 4, used: ["amazon"] },
    { id: "docker", name: "Docker",         d: "sw",  lv: 4, used: ["boeing", "h3d"] },
    { id: "git",    name: "Git",            d: "sw",  lv: 4, used: ["site", "amazon", "mbot"] },
    { id: "mt",     name: "Multithreading", d: "sw",  lv: 4, used: ["amazon"] },
    { id: "aws",    name: "AWS IoT / S3",   d: "sw",  lv: 3, used: ["amazon"] },
    { id: "julia",  name: "Julia",          d: "sw",  lv: 3, used: ["rob201"] },
    { id: "matlab", name: "MATLAB",         d: "sw",  lv: 2, used: [] },
    { id: "opencv", name: "OpenCV",         d: "sw",  lv: 3, used: [] },
    { id: "dsa",    name: "Data Structures & Algorithms", d: "sw", lv: 4, used: ["mbot"] },
    // Robotics
    { id: "ros2",   name: "ROS2",           d: "rob", lv: 5, used: ["h3d", "mbot"] },
    { id: "nav2",   name: "Nav2",           d: "rob", lv: 5, used: ["h3d"] },
    { id: "slam",   name: "SLAM (particle filter)", d: "rob", lv: 4, used: ["mbot", "h3d"] },
    { id: "ogrid",  name: "Occupancy grids", d: "rob", lv: 4, used: ["mbot"] },
    { id: "astar",  name: "A* planning",    d: "rob", lv: 4, used: ["mbot"] },
    { id: "carto",  name: "Cartographer",   d: "rob", lv: 3, used: ["h3d"] },
    { id: "slamtb", name: "Slam Toolbox",   d: "rob", lv: 3, used: ["h3d"] },
    { id: "dds",    name: "Cyclone DDS",    d: "rob", lv: 4, used: ["h3d"] },
    { id: "tf",     name: "TF trees",       d: "rob", lv: 4, used: ["h3d"] },
    { id: "fusion", name: "Sensor fusion",  d: "rob", lv: 4, used: ["h3d"] },
    { id: "isaac",  name: "Isaac Sim",      d: "rob", lv: 3, used: ["boeing"] },
    { id: "cv",     name: "Computer vision", d: "rob", lv: 3, used: ["mbot"] },
    { id: "dyn",    name: "Dynamics & simulation", d: "rob", lv: 3, used: ["boeing"] },
    // Embedded / electrical
    { id: "elinux", name: "Embedded Linux", d: "emb", lv: 4, used: ["amazon", "h3d"] },
    { id: "yocto",  name: "Yocto",          d: "emb", lv: 2, used: ["amazon"] },
    { id: "rtos",   name: "FreeRTOS",       d: "emb", lv: 3, used: [] },
    { id: "mqtt",   name: "MQTT",           d: "emb", lv: 4, used: ["amazon"] },
    { id: "dbus",   name: "D-Bus / IPC",    d: "emb", lv: 4, used: ["amazon"] },
    { id: "jetson", name: "Jetson AGX Orin", d: "emb", lv: 4, used: ["h3d"] },
    { id: "stm32",  name: "STM32",          d: "emb", lv: 3, used: ["h3d"] },
    { id: "lidar",  name: "LiDAR (Ouster)", d: "emb", lv: 4, used: ["h3d", "mbot"] },
    { id: "rs",     name: "RealSense depth", d: "emb", lv: 3, used: ["h3d"] },
    { id: "net",    name: "Ethernet, NTP, Wi-Fi", d: "emb", lv: 3, used: ["h3d", "amazon"] },
    { id: "ble",    name: "BLE / nRF52840", d: "emb", lv: 2, used: ["stirling"] },
    { id: "rpi",    name: "Raspberry Pi",   d: "emb", lv: 3, used: ["mbot"] },
    { id: "verilog", name: "Verilog",       d: "emb", lv: 2, used: [] },
    { id: "riscv",  name: "RISC-V assembly", d: "emb", lv: 2, used: [] },
    { id: "arch",   name: "Computer architecture", d: "emb", lv: 3, used: [] },
    // Mechanical
    { id: "f360",   name: "Fusion 360",     d: "mech", lv: 4, used: ["frc", "site", "grocery"] },
    { id: "blender", name: "Blender",       d: "mech", lv: 3, used: ["site"] },
    { id: "machining", name: "Machining",   d: "mech", lv: 3, used: ["frc", "grocery"] },
    { id: "proto",  name: "Prototyping",    d: "mech", lv: 4, used: ["frc", "grocery"] },
    { id: "mfg",    name: "Manufacturing",  d: "mech", lv: 3, used: ["frc", "grocery"] },
    { id: "linkage", name: "Four-bar linkages", d: "mech", lv: 3, used: ["grocery"] },
    { id: "pneu",   name: "Pneumatics",     d: "mech", lv: 3, used: ["grocery"] },
    { id: "fdm",    name: "3D printing (FDM)", d: "mech", lv: 3, used: ["grocery"] },
    { id: "cast",   name: "Mold making & casting", d: "mech", lv: 2, used: ["grocery"] },
    { id: "triz",   name: "TRIZ & concept selection", d: "mech", lv: 2, used: ["grocery"] },
    // Leadership
    { id: "teach",  name: "Teaching",       d: "lead", lv: 4, used: ["rob201"] },
    { id: "capt",   name: "Team leadership", d: "lead", lv: 4, used: ["frc", "h3d", "rsc"] },
    { id: "pm",     name: "Project management", d: "lead", lv: 3, used: ["frc", "h3d", "rsc", "grocery"] },
    { id: "jira",   name: "Jira / Scrum",   d: "lead", lv: 3, used: ["grocery"] }
  ]
};

export default SKILL_GRAPH;
