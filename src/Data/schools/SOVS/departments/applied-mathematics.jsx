import { Binary, Calculator, TrendingUp } from "lucide-react";

export const departmentLayoutData = {
  schoolCode: "SOVS",
  departmentId: "applied-mathematics",
  heroProps: {
    title: "Department of Mathematics",
    highlight: "Department of Applied Mathematics | SoVSAS",
    subtitle:
      "Delivering outstanding teaching and research in mathematical sciences, scientific computing, mathematical modeling, and optimization since the inception of Gautam Buddha University.",
    primaryButton: { label: "Explore Programmes" },
    secondaryButton: { label: "Department Labs" },
    backgroundImage:
      "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1920&q=80",
    features: [
      {
        icon: Binary,
        bg: "bg-gradient-to-br from-indigo-500 to-indigo-600",
        subtitle: "Scientific Computing",
        description: "Numerical analysis, simulation, and computational algorithms for complex systems",
      },
      {
        icon: Calculator,
        bg: "bg-gradient-to-br from-blue-500 to-blue-600",
        subtitle: "Mathematical Modeling",
        description: "Formulating predictive models for biological, ecological, and physical systems",
      },
      {
        icon: TrendingUp,
        bg: "bg-gradient-to-br from-teal-500 to-teal-600",
        subtitle: "Operations Research",
        description: "Optimization techniques, statistical inference, and quantitative decision analysis",
      },
    ],
  },
  hodProps: {
    title: "From the Desk of HOD, Mathematics",
    image: "/assets/Faculty/Dipti.jpg",
    name: "Dr. Dipti Singh",
    designation: "Head of Department, Ph.D.",
    messageParagraphs: [
      "The Department of Applied Mathematics at Gautam Buddha University is located in The School of Vocational Studies and Applied Sciences. It was established at the beginning of the university. The department reflects the university’s objective of excellence in teaching and research.",
      "In the pursuit of excellence, it aims to be consistent and oriented. It has grown into one of the country's premier Mathematical Sciences departments, delivering outstanding teaching and research. In addition, research is conducted in interdisciplinary areas of science and technology, contributing to the university's vibrant academic ambience.",
      "Our programmes are designed to develop a fine mathematical taste, nurture mathematical interests, encourage mathematical science research, and train computational scientists who can work on difficult real-world challenges. Every five years, we review and update all of our programmes to ensure that they meet the demand of time. Many of our students have been employed in various companies, and some have chosen to pursue research as a career. One undergraduate course (B.Sc Hons in Mathematics) was started by the department in 2019. The M.Sc in Applied Mathematics was started by the department in 2014. The faculty offers a vast number of elective courses to students in the B.Sc., M.Sc., B.Tech, and PhD programmes. The faculty offers new elective courses for PhD, M.Sc., and undergraduate students in the department on a regular basis to stay up with new research advancements. The courses offered are often popular alternatives for students from other departments as electives. Aside from classroom instruction, the department's faculty members have also contributed through authoring textbooks.",
      "The Department of Applied Mathematics has prioritised high-quality research and education since its founding. The department's faculty has always maintained strong research standards. The department's faculty have authored many textbooks and research monographs. The department's faculty have made significant contributions to research. Through many academic initiatives, the department maintains a very active academic climate. Visitors come to the department on a regular basis, resulting in collaborative research, interactions, and seminars.",
    ],
    contact: {
      name: "Dr. Dipti Singh",
      designation: "Head of Department - Applied Mathematics",
      email: "dipti@gbu.ac.in",
      phone: "0120-2344353",
    },
  },
  programsData: [
    {
      id: "btech-maths-computing",
      title: "B.Tech. (Maths and Computing)",
      level: "Undergraduate",
      duration: "4 Years",
      intake: "60 Students",
      description: "Interdisciplinary programme blending pure mathematics, computational algorithms, software architecture, and scientific computing.",
      image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-600 to-indigo-700",
      highlights: [
        "Advanced Calculus & Linear Algebra",
        "Data Structures & Algorithms",
        "Scientific & High-Performance Computing",
        "Machine Learning Foundations",
      ],
      syllabusUrl: "/courses/sovs/applied-mathematics/btech-maths-computing-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/sovs/applied-mathematics/btech-maths-computing-structure.pdf"
        }
      ],
    },
    {
      id: "bsc-hons-mathematics",
      title: "B.Sc. (Hons.) Mathematics",
      level: "Undergraduate",
      duration: "3-4 Years",
      intake: "40 Students",
      description: "Rigorous training in pure and applied mathematics covering algebra, real analysis, differential equations, and complex analysis.",
      image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=400&q=80",
      gradient: "from-indigo-600 to-purple-700",
      highlights: [
        "Abstract Algebra & Group Theory",
        "Real & Complex Analysis",
        "Ordinary & Partial Differential Equations",
        "Numerical Analysis & Programming",
      ],
      syllabusUrl: "/courses/sovs/applied-mathematics/bsc-hons-mathematics-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/sovs/applied-mathematics/bsc-hons-mathematics-structure-2023.pdf"
        }
      ],
    },
    {
      id: "bsc-hons-mes",
      title: "B.Sc. (Hons.) in Mathematics, Statistics, Economics",
      level: "Undergraduate",
      duration: "3-4 Years",
      intake: "40 Students",
      description: "Interdisciplinary triple-major combining mathematical rigor, statistical inference, data modeling, and quantitative economic analysis.",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80",
      gradient: "from-teal-600 to-blue-700",
      highlights: [
        "Probability & Mathematical Statistics",
        "Econometric Modeling",
        "Applied Optimization",
        "Quantitative Finance",
      ],
      syllabusUrl: "/courses/sovs/applied-mathematics/bsc-mes-structure-2023.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/sovs/applied-mathematics/bsc-mes-structure-2023.pdf"
        }
      ],
    },
    {
      id: "msc-applied-mathematics",
      title: "M.Sc. Mathematics",
      level: "Postgraduate",
      duration: "2 Years",
      intake: "30 Students",
      description: "Advanced post-graduate coursework in functional analysis, fluid dynamics, topology, mathematical modeling, and computational methods (started in 2014).",
      image: "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=400&q=80",
      gradient: "from-blue-700 to-indigo-800",
      highlights: [
        "Functional Analysis & Topology",
        "Fluid Dynamics",
        "Operations Research",
        "Master Dissertation",
      ],
      syllabusUrl: "/courses/sovs/applied-mathematics/msc-mathematics-syllabus-2018.pdf",
      syllabus: [
        {
          session: "Course Structure & Syllabus",
          url: "/courses/sovs/applied-mathematics/msc-mathematics-syllabus-2018.pdf"
        }
      ],
    },
    {
      id: "phd-applied-mathematics",
      title: "Ph.D. (Mathematics)",
      level: "Doctoral",
      duration: "3-5 Years",
      intake: "10 Students",
      description: "Doctoral research program promoting original innovations in numerical analysis, optimization theory, biomathematics, and cryptography.",
      image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=400&q=80",
      gradient: "from-slate-700 to-zinc-900",
      highlights: [
        "Doctoral Coursework",
        "Indexed Publications",
        "Mathematical Modeling",
        "Ph.D. Defense",
      ],
      syllabusUrl: "/courses/sovs/applied-mathematics/phd-mathematics-structure.pdf",
      syllabus: [
        {
          session: "Course Structure",
          url: "/courses/sovs/applied-mathematics/phd-mathematics-structure.pdf"
        }
      ],
    },
  ],
};
