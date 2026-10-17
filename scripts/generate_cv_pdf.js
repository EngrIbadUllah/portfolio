const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.join(__dirname, '..', 'public', 'Ibad_Ullah_CV.pdf');

// Create standard A4 document with 40pt margins
const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 40, bottom: 40, left: 45, right: 45 },
  autoFirstPage: true,
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

const TEAL = '#1D5D78';
const DARK = '#1A1A1A';
const MUTED = '#4A4A4A';
const LIGHT_MUTED = '#666666';

function drawHeaderRule(y) {
  doc
    .strokeColor(TEAL)
    .lineWidth(1.5)
    .moveTo(45, y)
    .lineTo(550, y)
    .stroke();
}

function drawSectionTitle(title, y) {
  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor(TEAL)
    .text(title.toUpperCase(), 45, y);
  
  doc
    .strokeColor(TEAL)
    .lineWidth(0.75)
    .moveTo(45, y + 14)
    .lineTo(180, y + 14)
    .stroke();
  
  return y + 22;
}

// ----------------------------------------------------
// PAGE 1
// ----------------------------------------------------
let y = 42;

// Name
doc.font('Helvetica-Bold').fontSize(24).fillColor(DARK).text('Ibad Ullah', 45, y);
y += 30;

// Subtitle
doc.font('Helvetica-Bold').fontSize(11).fillColor(TEAL).text('Software Engineering Undergraduate', 45, y);
y += 18;

// Contact Line
doc.font('Helvetica').fontSize(8.5).fillColor(MUTED);
const contactText = 'Islamabad, Pakistan  |  +92 315 8896730  |  ibadullahse@gmail.com  |  linkedin.com/in/ibad-ullah-b28a413a7  |  Portfolio: www.ibadullah.tech';
doc.text(contactText, 45, y);
y += 20;

// Main Divider Line
drawHeaderRule(y);
y += 18;

// PROFESSIONAL SUMMARY
y = drawSectionTitle('Professional Summary', y);
doc
  .font('Helvetica')
  .fontSize(9.5)
  .fillColor(DARK)
  .lineGap(3)
  .text(
    'Software Engineering undergraduate at Air University with practical experience in full-stack web development, system design, and social media management. Interested in applying technical knowledge to real products while gaining professional experience through an internship in software engineering or web development.',
    45,
    y,
    { width: 505, align: 'left' }
  );
y += 48;

// EDUCATION
y = drawSectionTitle('Education', y);

// Entry 1: BS Software Engineering
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('BS Software Engineering - Air University, Islamabad', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('2025-2029', 490, y);
y += 13;
doc.font('Helvetica').fontSize(8.5).fillColor(MUTED).text('Current CGPA: 2.9  |  3rd Semester  |  Expected graduation: 2029', 45, y);
y += 22;

// Entry 2: FSc Computer Science
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('FSc Computer Science - Islamia College Peshawar', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('2022-2024', 490, y);
y += 13;
doc.font('Helvetica').fontSize(8.5).fillColor(MUTED).text('956/1200  |  79.67%', 45, y);
y += 22;

// Entry 3: Matric, Science
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Matric, Science - Sudhum Children Academy, Rustam', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('Completed 2022', 460, y);
y += 13;
doc.font('Helvetica').fontSize(8.5).fillColor(MUTED).text('988/1100  |  89.82%', 45, y);
y += 32;

// EXPERIENCE
y = drawSectionTitle('Experience', y);

// Role 1: Social Media Manager & Content Creator
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Social Media Manager & Content Creator  ITSimplera Solutions', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('Current', 500, y);
y += 14;

const exp1Bullets = [
  "Manage social media content and the company's online presence.",
  "Create promotional posts, announcements, recruitment and internship content, and educational campaigns.",
  "Support community management and digital marketing activities, drawing on more than three years of content creation and social media experience.",
];
exp1Bullets.forEach((bullet) => {
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(bullet, 62, y, { width: 485, lineGap: 2 });
  y += bullet.length > 80 ? 22 : 14;
});
y += 10;

// Role 2: Intern ITSimplera Solutions
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Intern  ITSimplera Solutions', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('2 months', 495, y);
y += 14;
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('Completed a two-month professional internship.', 62, y, { width: 485 });
y += 24;

// Role 3: Technology & Web Development
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Technology & Web Development', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(MUTED).text('1+ years', 495, y);
y += 14;
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('Hands-on activity across web development, Git/GitHub, React.js, Supabase, and Vercel.', 62, y, { width: 485 });

// ----------------------------------------------------
// PAGE 2
// ----------------------------------------------------
doc.addPage();
y = 42;

// Page 2 Header
doc.font('Helvetica-Bold').fontSize(22).fillColor(DARK).text('Selected Projects', 45, y);
y += 28;
doc.font('Helvetica-Bold').fontSize(10.5).fillColor(TEAL).text('Software systems designed for academic and business use', 45, y);
y += 18;
drawHeaderRule(y);
y += 18;

// PROJECTS SECTION
y = drawSectionTitle('Projects', y);

// Project 1: CAMPUSORA
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('CAMPUSORA (Multi-Institute Management System)', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(LIGHT_MUTED).text('Campusora.app', 470, y);
y += 13;
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(MUTED).text('Project Developer / System Designer', 45, y);
y += 14;

const p1Bullets = [
  'Designed an academic management platform with role-based access control (RBAC), dynamic permissions, and administrative workflows.',
  'Implemented support for academic records, GPA/CGPA, fees, attendance, documents, a parent portal, audit logs, and reporting.',
];
p1Bullets.forEach((bullet) => {
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(bullet, 62, y, { width: 485, lineGap: 2 });
  y += bullet.length > 90 ? 22 : 14;
});
y += 10;

// Project 2: Restaurant Management & Ordering System
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Restaurant Management & Ordering System', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(LIGHT_MUTED).text('Web application', 465, y);
y += 13;
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(MUTED).text('Web Developer / System Developer', 45, y);
y += 14;

const p2Bullets = [
  'Built customer ordering flows for menus, carts, checkout, delivery, pickup, and dine-in service.',
  'Developed an admin dashboard, kitchen display system, real-time order updates, and notifications.',
];
p2Bullets.forEach((bullet) => {
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(bullet, 62, y, { width: 485, lineGap: 2 });
  y += 16;
});
y += 10;

// Project 3: Dr. Alaf Khan Clinic Website
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Dr. Alaf Khan Clinic Website Healthcare Website', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(LIGHT_MUTED).text('Web application', 465, y);
y += 13;
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(MUTED).text('Web Developer / Full-Stack Developer', 45, y);
y += 14;

const p3Bullets = [
  'Developed a professional healthcare website for Dr. Alaf Khan.',
  'Built an admin panel for managing services, blog posts, categories, FAQs, gallery items, and SEO settings.',
  'Implemented responsive design, WhatsApp/contact integration, location and map integration, and a user-friendly interface for patients.',
];
p3Bullets.forEach((bullet) => {
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(bullet, 62, y, { width: 485, lineGap: 2 });
  y += bullet.length > 90 ? 22 : 14;
});
y += 10;

// Project 4: Personal Portfolio Website
doc.font('Helvetica-Bold').fontSize(9.5).fillColor(DARK).text('Personal Portfolio Website', 45, y);
doc.font('Helvetica-Bold').fontSize(9).fillColor(LIGHT_MUTED).text('Portfolio Ibadullah.tech', 438, y);
y += 13;
doc.font('Helvetica-Bold').fontSize(8.5).fillColor(MUTED).text('Developer', 45, y);
y += 14;

const p4Bullets = [
  'Created a developer portfolio to present projects, skills, experience, and professional information.',
  'Used HTML, CSS, JavaScript, React.js, and Tailwind CSS.',
];
p4Bullets.forEach((bullet) => {
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('•', 50, y);
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(bullet, 62, y, { width: 485, lineGap: 2 });
  y += 15;
});
y += 24;

// TECHNICAL SKILLS
y = drawSectionTitle('Technical Skills', y);

const skills = [
  { label: 'Programming & web:', val: 'C++, HTML5, CSS3, JavaScript (Basics), React.js (Basics), Tailwind CSS (Basics)' },
  { label: 'Computer science:', val: 'Object-Oriented Programming (C++), problem solving, data structures basics' },
  { label: 'Data, deployment & tooling:', val: 'Supabase, Vercel, Git, GitHub, Visual Studio Code' },
  { label: 'Digital & emerging technology:', val: 'Canva, social media management tools, Web3 basics' },
];

skills.forEach((s) => {
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(DARK).text(s.label + ' ', 45, y, { continued: true });
  doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(s.val);
  y += 16;
});
y += 18;

// LANGUAGES & PROFESSIONAL INTERESTS
y = drawSectionTitle('Languages & Professional Interests', y);

doc.font('Helvetica-Bold').fontSize(8.5).fillColor(DARK).text('Languages: ', 45, y, { continued: true });
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text('English, Urdu, Pashto');
y += 18;

doc.font('Helvetica-Bold').fontSize(8.5).fillColor(DARK).text('Interests: ', 45, y, { continued: true });
doc.font('Helvetica').fontSize(8.5).fillColor(DARK).text(
  'Full-stack development, software engineering, backend and database development, blockchain/Web3, artificial intelligence and machine learning, cybersecurity, networking, and digital marketing.',
  { width: 505, lineGap: 2 }
);

doc.end();

writeStream.on('finish', () => {
  console.log('Successfully generated public/Ibad_Ullah_CV.pdf');
});
