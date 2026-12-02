import { Cpu, Wrench, Cog, Users, BookOpen, Award, Lightbulb, GraduationCap } from "lucide-react";

export const departmentLayoutData = {
  schoolCode: "SOE",
  departmentId: "mechanical",
  heroProps: {
    title: "Department of Mechanical Engineering",
    highlight: "Mechanical Engineering",
    subtitle:
      "Designing Machines, Driving Innovation — Empowering engineers with skills in design, manufacturing, thermal, and industrial engineering.",
    primaryButton: { label: "Explore Programs" },
    secondaryButton: { label: "Research Areas" },
    backgroundImage:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1920&q=80",
    features: [
      {
        icon: Cog,
        bg: "bg-gradient-to-br from-blue-500 to-blue-600",
        subtitle: "Machine Design",
        description: "CAD/CAM, FEA, product design, and manufacturing processes",
      },
      {
        icon: Cpu,
        bg: "bg-gradient-to-br from-indigo-500 to-indigo-600",
        subtitle: "Thermal Engineering",
        description: "Heat transfer, IC engines, refrigeration, and energy systems",
      },
      {
        icon: Wrench,
        bg: "bg-gradient-to-br from-cyan-500 to-cyan-600",
        subtitle: "Manufacturing",
        description: "CNC machining, 3D printing, welding, and quality engineering",
      },
    ],
  },
  hodProps: {
    title: "From the Desk of HOD, Mechanical Engineering",
    image: "/assets/Faculty/SOE-F0001.jpg",
    name: "Dr. Satpal Sharma",
    designation: "Head of Department",
    messageParagraphs: [
      "Greetings!",
      "Welcome to the Department of Mechanical Engineering at the School of Engineering, Gautam Buddha University. Mechanical Engineering is the backbone of the industrial world, and our department is committed to producing skilled engineers who can design, manufacture, and innovate.",
      "Our department offers B.Tech, M.Tech, and Ph.D programs with specializations in Thermal Engineering, Manufacturing, and Design Engineering. We emphasize hands-on learning through well-equipped workshops and laboratories.",
      "Our faculty members are actively involved in research areas including renewable energy, nanofluids, additive manufacturing, and tribology. We maintain strong industry connections for internships and placements.",
      "I invite you to explore our programs and be part of this journey of engineering excellence.",
    ],
    contact: {
      name: "Dr. Satpal Sharma",
      designation: "Head of Department - Mechanical Engineering",
      email: "hod.mech@gbu.ac.in",
      phone: "0120-234-9911",
    },
  },
  aboutProps: null,
  programsData: [
    {
      id: "btech-mechanical-engg",
      title: "B.Tech (Mechanical Engineering)",
      level: "UG",
      duration: "4 Years",
      intake: "60 Students",
      description: "Comprehensive study of thermodynamics, solid mechanics, fluid machinery, manufacturing processes, and machine design.",
      image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80",
      gradient: "from-amber-500 to-orange-600",
      highlights: [
        "Thermodynamics & Heat Transfer",
        "Machine Design & CAD",
        "Manufacturing Technologies",
        "Fluid Mechanics"
      ],
      syllabusUrl: "/courses/soe/mechanical/btech-mechanical-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (April 2023)",
          url: "/courses/soe/mechanical/btech-mechanical-structure-2023.pdf"
        },
        {
          session: "Syllabus (April 2023)",
          url: "/courses/soe/mechanical/btech-mechanical-syllabus-2023.pdf"
        }
      ]
    },
    {
      id: "btech-me-automobile-minor",
      title: "B.Tech Mechanical Engineering with minor (Automobile and Industrial Engineering)",
      level: "UG",
      duration: "4 Years",
      intake: "30 Students",
      description: "Specialized mechanical track in automotive chassis engineering, IC engines, vehicle aerodynamics, and operations research.",
      image: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=400&q=80",
      gradient: "from-red-500 to-orange-600",
      highlights: [
        "Automotive Chassis & Engines",
        "Industrial Operations Research",
        "Vehicle Dynamics",
        "Quality Control"
      ],
      syllabusUrl: "/courses/soe/mechanical/btech-me-automobile-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/soe/mechanical/btech-me-automobile-structure.pdf"
        }
      ]
    },
    {
      id: "btech-me-mechatronics-minor",
      title: "B.Tech Mechanical Engineering with minor (Mechatronics and Automation)",
      level: "UG",
      duration: "4 Years",
      intake: "30 Students",
      description: "Interdisciplinary minor merging microcontrollers, pneumatic/hydraulic actuators, PLC systems, and robotic cells.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=400&q=80",
      gradient: "from-orange-500 to-amber-600",
      highlights: [
        "PLC & Pneumatics",
        "Sensors & Actuators",
        "Robotic Cells",
        "Embedded Mechatronics"
      ],
      syllabusUrl: "/courses/soe/mechanical/btech-me-mechatronics-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/soe/mechanical/btech-me-mechatronics-structure.pdf"
        }
      ]
    },
    {
      id: "mtech-me-streams",
      title: "M.Tech. (Manufacturing Engg, Design Engg., Thermal Engg.)",
      level: "PG",
      duration: "2 Years",
      intake: "30 Students",
      description: "Advanced postgraduate modules in FEA analysis, computational fluid dynamics (CFD), additive manufacturing, and thermal design.",
      image: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80",
      gradient: "from-amber-600 to-red-700",
      highlights: [
        "Finite Element Analysis (FEA)",
        "Computational Fluid Dynamics",
        "Additive Manufacturing",
        "Master Thesis"
      ],
      syllabusUrl: "/courses/soe/mechanical/mtech-me-design-manuf-thermal-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (April 2023)",
          url: "/courses/soe/mechanical/mtech-me-design-manuf-thermal-structure-2023.pdf"
        },
        {
          session: "Thermal Engineering Syllabus",
          url: "/courses/soe/mechanical/mtech-me-thermal-syllabus.pdf"
        }
      ]
    },
    {
      id: "mtech-me-working-prof",
      title: "M.Tech in Mechanical Engineering (Weekend Program for Working Professionals)",
      level: "PG (Working Exec)",
      duration: "3 Years",
      intake: "30 Students",
      description: "Flexible weekend postgraduate degree providing industrial engineers with advanced design and manufacturing tools.",
      image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=400&q=80",
      gradient: "from-slate-600 to-slate-800",
      highlights: [
        "Weekend Timetable",
        "Applied Industrial Projects",
        "CAD/CAM & FEA",
        "Executive Degree"
      ],
      syllabusUrl: "/courses/soe/mechanical/mtech-me-working-prof-structure.pdf",
      syllabus: [
        {
          session: "Course Structure (Weekend Scheme)",
          url: "/courses/soe/mechanical/mtech-me-working-prof-structure.pdf"
        }
      ]
    },
    {
      id: "phd-mechanical-engg",
      title: "Ph.D. in Mechanical Engineering",
      level: "Doctoral",
      duration: "3-5 Years",
      intake: "15 Students",
      description: "Doctoral research program promoting original contributions in thermal sciences, nanomaterials, renewable energy, and CAD/CAM.",
      image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=400&q=80",
      gradient: "from-orange-600 to-amber-700",
      highlights: [
        "Doctoral Coursework",
        "Thermal & Materials Research",
        "Indexed Journal Publications",
        "Ph.D. Defense"
      ],
      syllabusUrl: "/courses/soe/mechanical/phd-me-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure (May 2023)",
          url: "/courses/soe/mechanical/phd-me-structure-2023.pdf"
        }
      ]
    }
  ],
  facultyStats: {
    text: "Our department has 9+ experienced faculty members with expertise in thermal, manufacturing, and design engineering.",
    stats: [
      { icon: BookOpen, numberText: "80+", subtitle: "Research Papers", bg: "bg-blue-50", color: "text-blue-600" },
      { icon: Award, numberText: "5+", subtitle: "Awards", bg: "bg-indigo-50", color: "text-indigo-600" },
      { icon: GraduationCap, custom: "PhD", numberText: "100%", subtitle: "PhD Faculty", bg: "bg-cyan-50", color: "text-cyan-600" },
      { icon: GraduationCap, custom: "Exp", numberText: "10+", subtitle: "Avg Experience", bg: "bg-purple-50", color: "text-purple-600" },
    ],
  },
  researchStats: null,
  topAchievers: null,
  achievements: null,
};
