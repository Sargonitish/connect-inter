import { AccountStatus, PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("Admin123!", 12);
  const staffHash = await bcrypt.hash("Staff123!", 12);
  const clientHash = await bcrypt.hash("Client123!", 12);

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "ApexForge Digital",
      tagline: "Engineering Digital Products That Scale",
      valueProposition:
        "We partner with ambitious businesses to design, build, and automate custom web, mobile, and AI-powered software.",
      email: "contact@apexforgedigital.com",
      phone: "+1 (555) 234-5678",
      whatsapp: "+15552345678",
      address: "Remote-First Digital Studio",
    },
  });

  await prisma.user.upsert({
    where: { email: "superadmin@apexforgedigital.com" },
    update: {},
    create: {
      email: "superadmin@apexforgedigital.com",
      name: "System Super Admin",
      passwordHash: adminHash,
      role: UserRole.SUPER_ADMIN,
      status: AccountStatus.ACTIVE,
      emailVerified: new Date(),
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: "manager@apexforgedigital.com" },
    update: {},
    create: {
      email: "manager@apexforgedigital.com",
      name: "Avery Morgan",
      passwordHash: staffHash,
      role: UserRole.MANAGER,
      status: AccountStatus.ACTIVE,
      emailVerified: new Date(),
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: manager.id },
    update: {},
    create: {
      userId: manager.id,
      department: "Delivery",
      jobTitle: "Delivery Manager",
      skills: ["Project Management", "Architecture", "Client Success"],
    },
  });

  const emp = await prisma.user.upsert({
    where: { email: "employee@apexforgedigital.com" },
    update: {},
    create: {
      email: "employee@apexforgedigital.com",
      name: "Jordan Lee",
      passwordHash: staffHash,
      role: UserRole.EMPLOYEE,
      status: AccountStatus.ACTIVE,
      emailVerified: new Date(),
    },
  });

  await prisma.employeeProfile.upsert({
    where: { userId: emp.id },
    update: {},
    create: {
      userId: emp.id,
      department: "Engineering",
      jobTitle: "Senior Full-Stack Engineer",
      skills: ["Next.js", "TypeScript", "PostgreSQL", "AI Automation"],
    },
  });

  const clientUser = await prisma.user.upsert({
    where: { email: "client@example.com" },
    update: {},
    create: {
      email: "client@example.com",
      name: "Demo Client",
      passwordHash: clientHash,
      role: UserRole.CLIENT,
      status: AccountStatus.ACTIVE,
      emailVerified: new Date(),
    },
  });

  await prisma.clientProfile.upsert({
    where: { userId: clientUser.id },
    update: {},
    create: {
      userId: clientUser.id,
      companyName: "Example Organization",
    },
  });

  const services = [
    {
      slug: "web-development",
      title: "Web Development",
      summary: "High-performance web applications and marketing platforms built with modern architectures.",
      problem: "Legacy or slow websites hurt conversion rates, search rankings, and operational agility.",
      approach: "We architect SSR/edge-ready Next.js applications backed by typed APIs and PostgreSQL.",
      deliverables: ["Responsive Web App", "Admin CMS", "SEO & Core Web Vitals", "Automated Tests"],
      technologies: ["Next.js", "React", "TypeScript", "PostgreSQL"],
      sortOrder: 1,
    },
    {
      slug: "app-development",
      title: "App Development",
      summary: "Cross-platform mobile and web apps engineered for reliability and intuitive user journeys.",
      problem: "Fragmented mobile experiences increase maintenance overhead and delay launches.",
      approach: "Unified component systems, offline-resilient APIs, and strict security controls.",
      deliverables: ["iOS & Android Builds", "API Integration", "Push Notifications", "Release Pipeline"],
      technologies: ["React Native", "TypeScript", "Node.js", "PostgreSQL"],
      sortOrder: 2,
    },
    {
      slug: "ui-ux-design",
      title: "UI/UX Design",
      summary: "Accessible, conversion-focused interfaces and scalable design systems.",
      problem: "Cluttered workflows confuse users and drive up support tickets.",
      approach: "User journey mapping, WCAG 2.2 AA accessible design tokens, and interactive prototypes.",
      deliverables: ["Design System", "Interactive Wireframes", "Accessibility Audit", "Component Specs"],
      technologies: ["Figma", "Design Tokens", "WCAG 2.2 AA"],
      sortOrder: 3,
    },
    {
      slug: "software-development",
      title: "Software Development",
      summary: "Custom internal tools, client portals, and enterprise workflow software.",
      problem: "Off-the-shelf SaaS tools rarely fit complex multi-role business operations.",
      approach: "Domain-driven schema design, RBAC enforcement, audit logging, and API integrations.",
      deliverables: ["Custom Portal", "Role-Based Access", "Audit Logging", "Cloud Deployment"],
      technologies: ["TypeScript", "Node.js", "Prisma", "PostgreSQL"],
      sortOrder: 4,
    },
    {
      slug: "ai-and-automation",
      title: "AI and Automation",
      summary: "Intelligent workflow automation, document pipelines, and custom AI assistants.",
      problem: "Manual triage, data entry, and repetitive support slow down growing teams.",
      approach: "Safe, human-in-the-loop LLM workflows integrated directly with your internal databases.",
      deliverables: ["Workflow Automation", "RAG Knowledge Base", "API Webhooks", "Evaluation Suite"],
      technologies: ["Python", "TypeScript", "LLM APIs", "Vector Search"],
      sortOrder: 5,
    },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  console.log("Platform database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
