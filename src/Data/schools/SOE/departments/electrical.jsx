import { Zap, Battery, CircuitBoard, Users, BookOpen, Award, Lightbulb, GraduationCap } from "lucide-react";

export const departmentLayoutData = {
  schoolCode: "SOE",
  departmentId: "electrical",
  heroProps: {
    title: "Department of Electrical Engineering",
    highlight: "Electrical Engineering",
    subtitle:
      "Powering the Future with Smart Energy Solutions — Excellence in power systems, control, electronics, and renewable energy.",
    primaryButton: { label: "Explore Programs" },
    secondaryButton: { label: "Research Areas" },
    backgroundImage:
      "https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=1920&q=80",
    features: [
      {
        icon: Zap,
        bg: "bg-gradient-to-br from-blue-500 to-blue-600",
        subtitle: "Power Systems",
        description: "Smart grid, renewable integration, and power quality",
      },
      {
        icon: Battery,
        bg: "bg-gradient-to-br from-purple-500 to-purple-600",
        subtitle: "Electric Vehicles",
        description: "EV drivetrain, battery management, and charging infrastructure",
      },
      {
        icon: CircuitBoard,
        bg: "bg-gradient-to-br from-cyan-500 to-cyan-600",
        subtitle: "Control Systems",
        description: "PLC, SCADA, robotics, and industrial automation",
      },
    ],
  },
  hodProps: {
    title: "From the Desk of HOD, Electrical Engineering",
    image: "/assets/Faculty/SOE-F0003.jpg",
    name: "Dr. Mohd. Ahmad Ansari",
    designation: "Head of Department",
    messageParagraphs: [
      "Greetings!",
      "Welcome to the Department of Electrical Engineering at the School of Engineering, Gautam Buddha University. Electrical Engineering is the cornerstone of modern civilization, powering everything from homes to industries, and our department is at the forefront of this evolution.",
      "We offer a wide range of programs including B.Tech, M.Tech with multiple specializations, integrated dual-degree, and Ph.D programs. Our curriculum is designed to cover power systems, electronics, control, instrumentation, and emerging areas like electric vehicles and renewable energy.",
      "Our faculty are actively researching in areas such as smart grid technology, AI-based battery management, power electronics, and solar energy integration. We maintain partnerships with Siemens, ABB, and Schneider Electric.",
      "I invite you to join us in shaping the future of energy and technology.",
    ],
    contact: {
      name: "Dr. Mohd. Ahmad Ansari",
      designation: "Head of Department - Electrical Engineering",
      email: "hod.ee@gbu.ac.in",
      phone: "0120-234-9913",
    },
  },
  aboutProps: null,
  programsData: [
    {
      id: "int-btech-mtech-ee",
      title: "Integrated B.Tech. + M.Tech./MBA (Electrical Engineering)",
      level: "Dual Degree",
      duration: "5 Years",
      intake: "30 Students",
      description: "Integrated dual-degree covering power systems, advanced control, electrical drives, and managerial principles.",
      image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-600 to-indigo-700",
      highlights: [
        "Power Grid Design",
        "Electrical Drives & SCADA",
        "Industrial Management",
        "Master Dissertation"
      ],
      syllabusUrl: "/courses/soe/electrical/int-btech-mtech-ee-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023 onwards)",
          url: "/courses/soe/electrical/int-btech-mtech-ee-structure-2023.pdf"
        }
      ]
    },
    {
      id: "btech-electrical-engg",
      title: "B.Tech (Electrical Engineering)",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Core curriculum in power systems, electrical machines, power electronics, transmission networks, and microcontrollers.",
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-500 to-cyan-600",
      highlights: [
        "Electrical Machines",
        "Power Electronics",
        "Smart Grid Technologies",
        "Control Systems"
      ],
      syllabusUrl: "/courses/soe/electrical/btech-ee-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023 onwards)",
          url: "/courses/soe/electrical/btech-ee-structure-2023.pdf"
        }
      ]
    },
    {
      id: "btech-ee-comp-engg",
      title: "B.Tech. (Electrical and Computer Engineering)",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Interdisciplinary study combining electrical hardware, embedded architectures, computer networks, and software engineering.",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80",
      gradient: "from-indigo-500 to-blue-600",
      highlights: [
        "Embedded Systems",
        "Computer Architecture",
        "Digital Electronics",
        "Network Protocols"
      ],
      syllabusUrl: "/courses/soe/electrical/btech-ee-comp-engg-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023 onwards)",
          url: "/courses/soe/electrical/btech-ee-comp-engg-structure-2023.pdf"
        }
      ]
    },
    {
      id: "btech-ee-specializations",
      title: "B.Tech Electrical Engineering (Minors in EV, Biomedical, Industrial Automation)",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Specialized tracks in Industrial Automation, Electric Vehicles (EV), AI & Machine Learning, and Biomedical Engineering.",
      image: "https://images.unsplash.com/photo-1558441719-8b489c652756?auto=format&fit=crop&w=400&q=80",
      gradient: "from-cyan-500 to-teal-600",
      highlights: [
        "Electric Vehicle Powertrains",
        "Industrial PLC & SCADA",
        "AI & ML for Grids",
        "Biomedical Instrumentation"
      ],
      syllabusUrl: "/courses/soe/electrical/btech-ee-ev-biomedical-automation-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023 onwards)",
          url: "/courses/soe/electrical/btech-ee-ev-biomedical-automation-structure-2023.pdf"
        }
      ]
    },
    {
      id: "btech-robotics-ai",
      title: "B.Tech. in Robotics and Artificial Intelligence",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Cutting-edge curriculum covering autonomous robotics, computer vision, kinematics, reinforcement learning, and ROS.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=400&q=80",
      gradient: "from-purple-500 to-indigo-600",
      highlights: [
        "Robot Kinematics & ROS",
        "Computer Vision",
        "Autonomous Navigation",
        "Sensors & Actuators"
      ],
      syllabusUrl: "/courses/soe/electrical/btech-ee-robotics-ai-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/soe/electrical/btech-ee-robotics-ai-structure.pdf"
        }
      ]
    },
    {
      id: "btech-eee",
      title: "B.Tech. (Electrical and Electronics Engineering - EEE)",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Dual focus on heavy electrical transmission systems alongside microelectronics, signal processing, and VLSI.",
      image: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-600 to-teal-600",
      highlights: [
        "Analog & Digital VLSI",
        "Power Transmission",
        "Signal Processing",
        "Solid State Devices"
      ],
      syllabusUrl: "/courses/soe/electrical/btech-ee-eee-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023 onwards)",
          url: "/courses/soe/electrical/btech-ee-eee-structure-2023.pdf"
        }
      ]
    },
    {
      id: "mtech-ee-inst-ctrl",
      title: "M.Tech. (Instrumentation and Control)",
      level: "PG",
      duration: "2 Years",
      intake: "20 Students",
      description: "Advanced industrial instrumentation, adaptive control theory, transducer design, and automated sensor networks.",
      image: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80",
      gradient: "from-teal-600 to-cyan-700",
      highlights: [
        "Industrial Transducers",
        "Optimal Control Theory",
        "DCS & PLC Automation",
        "Thesis"
      ],
      syllabusUrl: "/courses/soe/electrical/mtech-ee-instrumentation-structure.pdf",
      syllabus: [
        {
          session: "Course Structure (Sept 2019)",
          url: "/courses/soe/electrical/mtech-ee-instrumentation-structure.pdf"
        }
      ]
    },
    {
      id: "mtech-ee-ctrl-robotics",
      title: "M.Tech. (Control and Robotics)",
      level: "PG",
      duration: "2 Years",
      intake: "20 Students",
      description: "Advanced robotic manipulator design, non-linear control systems, SLAM algorithms, and robotic vision.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=400&q=80",
      gradient: "from-purple-600 to-indigo-700",
      highlights: [
        "Non-Linear Control",
        "Robot Dynamics",
        "Autonomous SLAM",
        "Master Research"
      ],
      syllabusUrl: "/courses/soe/electrical/mtech-ee-control-robotics-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/soe/electrical/mtech-ee-control-robotics-structure.pdf"
        }
      ]
    },
    {
      id: "mtech-ee-specializations",
      title: "M.Tech in Electrical Engineering (RES, PS, I&C, PED, C&R, ISP)",
      level: "PG",
      duration: "2 Years",
      intake: "30 Students",
      description: "Specialized postgraduate streams in Renewable Energy, Power Systems, Power Electronics & Drives, and Signal Processing.",
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-600 to-indigo-700",
      highlights: [
        "Renewable Energy Systems",
        "Power Electronic Converters",
        "Grid Stability Analysis",
        "DSP Processors"
      ],
      syllabusUrl: "/courses/soe/electrical/mtech-ee-specializations-structure.pdf",
      syllabus: [
        {
          session: "Course Structure (Specializations)",
          url: "/courses/soe/electrical/mtech-ee-specializations-structure.pdf"
        }
      ]
    },
    {
      id: "mtech-ee-power-energy",
      title: "M.Tech. (Power System and Energy Management)",
      level: "PG",
      duration: "2 Years",
      intake: "20 Students",
      description: "Focuses on modern energy auditing, deregulation, renewable integration, HVDC transmission, and smart grid security.",
      image: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=400&q=80",
      gradient: "from-amber-600 to-orange-700",
      highlights: [
        "Energy Auditing & Management",
        "HVDC Transmission",
        "Smart Grid Architecture",
        "Microgrids"
      ],
      syllabusUrl: "/courses/soe/electrical/mtech-ee-power-energy-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023)",
          url: "/courses/soe/electrical/mtech-ee-power-energy-structure-2023.pdf"
        }
      ]
    },
    {
      id: "mtech-ee-working-prof",
      title: "M.Tech Electrical Engineering (Weekend Program for Working Professionals)",
      level: "PG (Working Exec)",
      duration: "3 Years",
      intake: "30 Students",
      description: "Weekend executive postgraduate program designed for industry engineers covering Power Systems, Drives, and Automation.",
      image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=400&q=80",
      gradient: "from-slate-600 to-slate-800",
      highlights: [
        "Weekend Delivery Model",
        "Industry Project Track",
        "Power Drives & Control",
        "Executive Certification"
      ],
      syllabusUrl: "/courses/soe/electrical/mtech-ee-working-prof-structure.pdf",
      syllabus: [
        {
          session: "Course Structure (Weekend Scheme)",
          url: "/courses/soe/electrical/mtech-ee-working-prof-structure.pdf"
        }
      ]
    },
    {
      id: "phd-electrical-engg",
      title: "Ph.D. (Electrical and Electronics Engg.)",
      level: "Doctoral",
      duration: "3-5 Years",
      intake: "15 Students",
      description: "Doctoral research program promoting original innovations in renewable grids, high-voltage engineering, and smart sensors.",
      image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=400&q=80",
      gradient: "from-green-600 to-teal-700",
      highlights: [
        "Independent Research",
        "Journal Publications",
        "High-Voltage Labs",
        "Doctoral Defense"
      ],
      syllabusUrl: "/courses/soe/electrical/phd-ee-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023)",
          url: "/courses/soe/electrical/phd-ee-structure-2023.pdf"
        }
      ]
    }
  ],
  facultyStats: {
    text: "Our department has 16+ faculty members with expertise in power, control, electronics, and renewable energy.",
    stats: [
      { icon: BookOpen, numberText: "60+", subtitle: "Research Papers", bg: "bg-blue-50", color: "text-blue-600" },
      { icon: Award, numberText: "6+", subtitle: "Awards", bg: "bg-purple-50", color: "text-purple-600" },
      { icon: GraduationCap, custom: "PhD", numberText: "100%", subtitle: "PhD Faculty", bg: "bg-cyan-50", color: "text-cyan-600" },
      { icon: GraduationCap, custom: "Exp", numberText: "12+", subtitle: "Avg Experience", bg: "bg-indigo-50", color: "text-indigo-600" },
    ],
  },
  researchStats: null,
  topAchievers: null,
  achievements: null,
};
