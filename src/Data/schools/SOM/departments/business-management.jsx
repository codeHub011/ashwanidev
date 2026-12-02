import { Briefcase, Users, BookOpen, Award, Lightbulb, GraduationCap, TrendingUp, Building } from "lucide-react";

/**
 * SOM — Department of Business Management
 * School of Management
 */
export const departmentLayoutData = {
  schoolCode: "SOM",
  departmentId: "business-management",
  heroProps: {
    title: "Department of Business Management",
    highlight: "Business Management",
    subtitle:
      "Developing business leaders through innovative management education, blending theoretical knowledge with practical industry exposure at Gautam Buddha University.",
    primaryButton: { label: "Explore Programs" },
    secondaryButton: { label: "Research Areas" },
    backgroundImage:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1920&q=80",
    features: [
      {
        icon: Briefcase,
        bg: "bg-gradient-to-br from-orange-500 to-orange-600",
        subtitle: "MBA Programs",
        description:
          "Full-time MBA, Executive MBA, BBA+MBA Dual Degree, and MBA in Business Analytics & Data Science",
      },
      {
        icon: TrendingUp,
        bg: "bg-gradient-to-br from-blue-500 to-blue-600",
        subtitle: "Finance & Analytics",
        description:
          "Financial management, capital markets, business analytics, and data-driven decision making",
      },
      {
        icon: Users,
        bg: "bg-gradient-to-br from-purple-500 to-purple-600",
        subtitle: "HRM & Marketing",
        description:
          "Human resource management, marketing strategy, consumer behaviour, and organizational development",
      },
    ],
  },
  hodProps: {
    title: "From the Desk of HOD, SOM",
    image: "/assets/Faculty/SOM-F0005.jpg",
    name: "Dr. Naveen Kumar",
    designation: "Head of Department",
    messageParagraphs: [
      "Welcome to the School of Management (SOM) at Gautam Buddha University.",
      "Our school commenced its first batch of MBA in August 2008 with 120 students and has since grown with an integrated focus on exploring and creating new avenues for young aspirants through strategic collaborations with institutions and enterprises of national and international repute.",
      "GBUSM has state of the art classroom and computing facilities, supported by an extensive library of books, journals, films and databases, and a meditation centre. All academic programmes of GBU are fully residential. The serene and pollution-free campus, with extensive sports and co-curricular facilities, is well equipped to meet all the essential requirements of the residents.",
      "The curriculum of all its academic activities has international and cross cultural focus. The teaching pedagogy at SOM blends lectures, experience sharing, case-based learning, and analytical problem solving. We offer a wide range of programs including MBA, Dual Degree BBA+MBA, B.Com (Honours), M.Com, MBA (Executive), MBA (Business Analytics & Data Science), and Doctoral Programme.",
      "Our faculty members are accomplished scholars who bring a rich blend of academic expertise and industry experience. The Corporate Resource Center (CRC) ensures strong industry connections through summer internships, final placements, and pre-placement training.",
      "I invite you to explore our programs and become part of a vibrant community that values curiosity, integrity, and excellence in management education.",
    ],
    contact: {
      name: "Dr. Naveen Kumar",
      designation: "Head of Department - Business Management",
      email: "naveen@gbu.ac.in",
      phone: "0120-2346144",
    },
  },
  aboutProps: null,
  programsData: [
    {
        id: "dual-degree-bba-mba",
        title: "Dual Degree BBA + MBA (with Exit Option)",
        level: "UG/PG Integrated",
        duration: "4-5 Years",
        intake: "60 Students",
        description: "Integrated 5-year business administration degree providing foundational managerial acumen with exit option at BBA (Hons.) and advanced MBA specializations in Finance, Marketing, HR, and Operations.",
        image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=400&q=80",
        gradient: "from-blue-600 to-indigo-700",
        highlights: [
            "Dual Degree Integration",
            "BBA Exit Option",
            "Cross-Disciplinary Electives",
            "Corporate Summer Internship"
        ],
        syllabusUrl: "/courses/som/business-management/bba-mba-dual-degree-structure-2025.pdf",
        syllabus: [
            {
                session: "Course Structure (2025 onwards)",
                url: "/courses/som/business-management/bba-mba-dual-degree-structure-2025.pdf"
            },
            {
                session: "Course Outline / Syllabus",
                url: "/courses/som/business-management/bba-mba-dual-degree-syllabus-2025.pdf"
            }
        ]
    },
    {
        id: "bcom-honours",
        title: "B.Com. (Honours)",
        level: "UG",
        duration: "3-4 Years",
        intake: "60 Students",
        description: "Comprehensive financial accounting, corporate taxation, auditing standards, banking laws, business analytics, and cost management under the National Education Policy (NEP).",
        image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80",
        gradient: "from-emerald-600 to-teal-700",
        highlights: [
            "Corporate Accounting & Tax",
            "Auditing & Assurance",
            "Financial Management",
            "NEP Multidisciplinary Framework"
        ],
        syllabusUrl: "/courses/som/business-management/bcom-hons-structure-2023.pdf",
        syllabus: [
            {
                session: "Course Structure (NEP 2023)",
                url: "/courses/som/business-management/bcom-hons-structure-2023.pdf"
            },
            {
                session: "Syllabus (NEP 2025)",
                url: "/courses/som/business-management/bcom-hons-syllabus-2025.pdf"
            }
        ]
    },
    {
        id: "master-business-administration",
        title: "MBA (Master of Business Administration)",
        level: "PG",
        duration: "2 Years",
        intake: "120 Students",
        description: "Flagship postgraduate management program offering dual specializations in Finance, Marketing, Human Resource Management, Operations & Supply Chain, and Information Technology.",
        image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80",
        gradient: "from-amber-600 to-orange-700",
        highlights: [
            "Dual Specializations",
            "Harvard Case Methodology",
            "Corporate Mentorship",
            "Live Consulting Projects"
        ],
        syllabusUrl: "/courses/som/business-management/mba-structure-2023.pdf",
        syllabus: [
            {
                session: "Course Structure",
                url: "/courses/som/business-management/mba-structure-2023.pdf"
            },
            {
                session: "Course Outline (2025 onwards)",
                url: "/courses/som/business-management/mba-course-outline-2025.pdf"
            }
        ]
    },
    {
        id: "mba-executive",
        title: "MBA (Executive)",
        level: "PG (Executive)",
        duration: "2 Years",
        intake: "30 Students",
        description: "Intensive weekend executive management program tailored for working professionals, corporate executives, and entrepreneurs focusing on strategic leadership and global business transformation.",
        image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
        gradient: "from-slate-700 to-zinc-900",
        highlights: [
            "Weekend Delivery Format",
            "Strategic Decision Making",
            "C-Suite Leadership Modules",
            "Executive Industry Capstone"
        ],
        syllabusUrl: "/courses/som/business-management/mba-executive-structure-2025.pdf",
        syllabus: [
            {
                session: "Course Structure (2025 onwards)",
                url: "/courses/som/business-management/mba-executive-structure-2025.pdf"
            },
            {
                session: "Course Outline (2025 onwards)",
                url: "/courses/som/business-management/mba-executive-outline-2025.pdf"
            },
            {
                session: "Executive MBA Brochure",
                url: "/courses/som/business-management/mba-executive-brochure.pdf"
            }
        ]
    },
    {
        id: "mba-business-analytics",
        title: "MBA (Business Analytics & Data Science)",
        level: "PG",
        duration: "2 Years",
        intake: "40 Students",
        description: "Techno-managerial curriculum integrating predictive modeling, machine learning for business, big data visualization (Tableau/PowerBI), quantitative marketing, and fintech analytics.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80",
        gradient: "from-indigo-600 to-purple-700",
        highlights: [
            "Predictive & Prescriptive Analytics",
            "Python & R for Decision Science",
            "Data Visualization & Dashboards",
            "FinTech & Marketing Models"
        ],
        syllabusUrl: "/courses/som/business-management/mba-business-analytics-structure.pdf",
        syllabus: [
            {
                session: "Course Structure",
                url: "/courses/som/business-management/mba-business-analytics-structure.pdf"
            },
            {
                session: "Course Outline (2025 onwards)",
                url: "/courses/som/business-management/mba-business-analytics-outline-2025.pdf"
            },
            {
                session: "Programme Brochure",
                url: "/courses/som/business-management/mba-business-analytics-brochure.pdf"
            }
        ]
    },
    {
        id: "phd-business-management",
        title: "Ph.D. in Business Management",
        level: "Doctoral",
        duration: "3-5 Years",
        intake: "15 Students",
        description: "Rigorous doctoral research program cultivating original scholarship in organizational behavior, corporate governance, strategic finance, consumer psychology, and supply chain dynamics.",
        image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80",
        gradient: "from-blue-700 to-slate-900",
        highlights: [
            "Advanced Research Methodologies",
            "Quantitative & Qualitative Analysis",
            "Peer-Reviewed Journal Publishing",
            "Ph.D. Dissertation Defense"
        ],
        syllabusUrl: "/courses/som/business-management/phd-business-management-structure-2025.pdf",
        syllabus: [
            {
                session: "Course Structure (2025 onwards)",
                url: "/courses/som/business-management/phd-business-management-structure-2025.pdf"
            },
            {
                session: "Course Outline (2025 onwards)",
                url: "/courses/som/business-management/phd-business-management-outline-2025.pdf"
            }
        ]
    }
],
  facultyStats: {
    text: "Our 17+ faculty members bring rich academic expertise and industry experience across Finance, HRM, Marketing, Operations, Strategy, and Analytics.",
    stats: [
      { numberText: "17+", subtitle: "Faculty Members" },
      { numberText: "6", subtitle: "Research Areas" },
      { numberText: "50+", subtitle: "Publications" },
    ],
  },
  researchStats: [],
  topAchievers: [],
  achievements: [
    {
      title: "Ranked 5th in CSR-B School Survey 2024",
      year: "2024",
      description: "Ranked 5th among government B-schools in the CSR-B School Survey 2024.",
    },
    {
      title: "NAAC B+ Grade Accreditation",
      year: "2024",
      description: "Gautam Buddha University received NAAC B+ grade accreditation.",
    },
    {
      title: "ICSSR Sponsored AI Research Methodology Course",
      year: "2024",
      description: "10-day ICSSR-sponsored course on Integration of AI in Research for management scholars.",
    },
    {
      title: "International Conferences ICBITSS-2 & ICIRASMT",
      year: "2022",
      description: "Successfully hosted two international conferences on business innovation, technology, and social science.",
    },
  ],
};
