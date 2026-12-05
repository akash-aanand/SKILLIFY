// Seed Employees
export const INITIAL_EMPLOYEES = [
  { id: '159838', name: 'Shreyasi Dey', email: 'shreyasi.dey@skillify.com', role: 'ADMIN', department: 'Human Resources', designation: 'HR Director & Admin', manager: 'Executive Board', joinedDate: '2021-03-15', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { id: '159834', name: 'Shreya Sinha', email: 'shreya.sinha@skillify.com', role: 'MANAGER', department: 'Technology', designation: 'Engineering Lead', manager: 'Shreyasi Dey', joinedDate: '2020-08-10', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150' },
  { id: '160122', name: 'Tanisha Khandelwal', email: 'tanisha.k@skillify.com', role: 'EMPLOYEE', department: 'Technology', designation: 'Senior Frontend Developer', manager: 'Shreya Sinha', joinedDate: '2022-01-20', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: '159823', name: 'Smita Nibedita', email: 'smita.n@skillify.com', role: 'EMPLOYEE', department: 'Technology', designation: 'Cloud Solutions Architect', manager: 'Shreya Sinha', joinedDate: '2021-11-05', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150' },
  { id: '159859', name: 'Sameera Kar', email: 'sameera.kar@skillify.com', role: 'EMPLOYEE', department: 'Technology', designation: 'DevOps Engineer', manager: 'Shreya Sinha', joinedDate: '2022-06-12', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150' },
  { id: '159893', name: 'Swati Samantaray', email: 'swati.s@skillify.com', role: 'EMPLOYEE', department: 'Consulting', designation: 'Data Specialist', manager: 'Shreya Sinha', joinedDate: '2023-02-01', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' },
  { id: '159832', name: 'Simran Mishra', email: 'simran.m@skillify.com', role: 'EMPLOYEE', department: 'Consulting', designation: 'AI Systems Engineer', manager: 'Shreya Sinha', joinedDate: '2022-09-18', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
  { id: '159835', name: 'Sweta Sahu', email: 'sweta.sahu@skillify.com', role: 'EMPLOYEE', department: 'Operations', designation: 'Project Manager', manager: 'Shreya Sinha', joinedDate: '2021-05-30', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150' },
  { id: '159829', name: 'Priyanka Priyadarsani Panigrahy', email: 'priyanka.p@skillify.com', role: 'EMPLOYEE', department: 'Technology', designation: 'Backend Specialist', manager: 'Shreya Sinha', joinedDate: '2022-11-14', avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150' },
  { id: '159830', name: 'Itismita Choudhury', email: 'itismita.c@skillify.com', role: 'EMPLOYEE', department: 'Consulting', designation: 'Security Consultant', manager: 'Shreya Sinha', joinedDate: '2023-04-10', avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150' },
  { id: '159821', name: 'Trisha Mukherjee', email: 'trisha.m@skillify.com', role: 'EMPLOYEE', department: 'Operations', designation: 'Business Analyst', manager: 'Shreya Sinha', joinedDate: '2023-07-22', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150' }
];

export const INITIAL_SKILLS = [
  { id: 's1', employeeId: '160122', name: 'React', category: 'Programming Languages', proficiency: 'Expert', yearsOfExperience: 4, lastUsed: '2026-12-01', notes: 'Core frontend tech stack' },
  { id: 's2', employeeId: '160122', name: 'Java', category: 'Programming Languages', proficiency: 'Advanced', yearsOfExperience: 3, lastUsed: '2026-11-20', notes: 'Spring Boot APIs' },
  { id: 's3', employeeId: '160122', name: 'Docker', category: 'DevOps', proficiency: 'Intermediate', yearsOfExperience: 2, lastUsed: '2026-10-15', notes: 'Containerization' },
  { id: 's4', employeeId: '159823', name: 'Azure', category: 'Cloud & Infrastructure', proficiency: 'Expert', yearsOfExperience: 5, lastUsed: '2026-12-04', notes: 'Architecting cloud infra' },
  { id: 's5', employeeId: '159823', name: 'Kubernetes', category: 'DevOps', proficiency: 'Advanced', yearsOfExperience: 3, lastUsed: '2026-11-30', notes: 'Cluster management' },
  { id: 's6', employeeId: '159859', name: 'Docker', category: 'DevOps', proficiency: 'Expert', yearsOfExperience: 4, lastUsed: '2026-12-02', notes: 'CI/CD pipeline integration' },
  { id: 's7', employeeId: '159893', name: 'SQL', category: 'Data & Analytics', proficiency: 'Expert', yearsOfExperience: 4, lastUsed: '2026-12-03', notes: 'Complex analytics queries' },
  { id: 's8', employeeId: '159893', name: 'Python', category: 'Data & Analytics', proficiency: 'Advanced', yearsOfExperience: 3, lastUsed: '2026-11-28', notes: 'Pandas & ML pipelines' },
  { id: 's9', employeeId: '159832', name: 'Python', category: 'AI/Machine Learning', proficiency: 'Expert', yearsOfExperience: 4, lastUsed: '2026-12-04', notes: 'LLM fine-tuning' },
  { id: 's10', employeeId: '159829', name: 'Java', category: 'Programming Languages', proficiency: 'Expert', yearsOfExperience: 5, lastUsed: '2026-12-05', notes: 'Microservices architecture' }
];

// Helper to calculate dynamic dynamic relative dates
const today = new Date();
const addDays = (days) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const INITIAL_CERTIFICATIONS = [
  { id: 'c1', employeeId: '160122', name: 'Microsoft Azure Fundamentals', issuingOrganisation: 'Microsoft', credentialId: 'AZ-900-88492', issueDate: '2024-01-15', expiryDate: addDays(45), proofUrl: '/sample-cert.pdf', status: 'In Progress' }, // Expiring soon
  { id: 'c2', employeeId: '160122', name: 'React Advanced Certification', issuingOrganisation: 'Meta', credentialId: 'META-RCT-3921', issueDate: '2025-05-10', expiryDate: addDays(400), proofUrl: '/sample-cert.pdf', status: 'Completed' },
  { id: 'c3', employeeId: '159823', name: 'AZ-104: Microsoft Azure Administrator', issuingOrganisation: 'Microsoft', credentialId: 'AZ-104-55421', issueDate: '2023-02-10', expiryDate: addDays(-20), proofUrl: '/sample-cert.pdf', status: 'Completed' }, // Expired
  { id: 'c4', employeeId: '159823', name: 'AWS Certified Solutions Architect', issuingOrganisation: 'Amazon Web Services', credentialId: 'AWS-SAA-9021', issueDate: '2024-06-01', expiryDate: addDays(300), proofUrl: '/sample-cert.pdf', status: 'Completed' },
  { id: 'c5', employeeId: '159859', name: 'Docker Certified Associate', issuingOrganisation: 'Docker', credentialId: 'DCA-88912', issueDate: '2024-03-20', expiryDate: addDays(60), proofUrl: '/sample-cert.pdf', status: 'Completed' }, // Expiring soon
  { id: 'c6', employeeId: '159832', name: 'AI-900: Microsoft Azure AI Fundamentals', issuingOrganisation: 'Microsoft', credentialId: 'AI-900-4412', issueDate: '2025-01-10', expiryDate: addDays(500), proofUrl: '/sample-cert.pdf', status: 'Completed' },
  { id: 'c7', employeeId: '159835', name: 'PMP - Project Management Professional', issuingOrganisation: 'PMI', credentialId: 'PMP-99201', issueDate: '2023-10-05', expiryDate: addDays(250), proofUrl: '/sample-cert.pdf', status: 'Completed' },
  { id: 'c8', employeeId: '159830', name: 'Cisco Certified Network Associate (CCNA)', issuingOrganisation: 'Cisco', credentialId: 'CCNA-11029', issueDate: '2022-04-12', expiryDate: addDays(-100), proofUrl: '/sample-cert.pdf', status: 'Completed' }, // Expired
  { id: 'c9', employeeId: '159893', name: 'Power BI Data Analyst Associate', issuingOrganisation: 'Microsoft', credentialId: 'PL-300-3392', issueDate: '2024-08-15', expiryDate: addDays(180), proofUrl: '/sample-cert.pdf', status: 'Completed' }
];

export const INITIAL_COURSES = [
  { id: 'tr1', name: 'Azure Cloud Architecture Deep Dive', provider: 'Microsoft', level: 'Advanced', duration: '12 Hours', description: 'Master cloud native infrastructure, scalability and security designs.', skillImproved: 'Azure', url: '#' },
  { id: 'tr2', name: 'Complete React & Redux Toolkit', provider: 'Udemy', level: 'Intermediate', duration: '24 Hours', description: 'Build enterprise frontend applications with state management.', skillImproved: 'React', url: '#' },
  { id: 'tr3', name: 'Deloitte Enterprise AI & LLM Implementation', provider: 'Deloitte Learning', level: 'Advanced', duration: '16 Hours', description: 'Practical deployment of AI models in enterprise workflows.', skillImproved: 'AI/Machine Learning', url: '#' },
  { id: 'tr4', name: 'Google Cloud Professional Data Engineer', provider: 'Coursera', level: 'Expert', duration: '30 Hours', description: 'Design operational data processing systems and pipelines.', skillImproved: 'Data & Analytics', url: '#' }
];

export const INITIAL_NOTIFICATIONS = [
  { id: 'n1', userId: '160122', title: 'Certification Expiring', message: 'Your Microsoft Azure Fundamentals certification expires in 45 days. Renew now!', date: addDays(-1), isRead: false, type: 'expiry' },
  { id: 'n2', userId: '160122', title: 'Training Assigned', message: 'Shreya Sinha recommended Azure Cloud Architecture Deep Dive for you.', date: addDays(-2), isRead: false, type: 'training' },
  { id: 'n3', userId: '159834', title: 'Team Skill Gap Warning', message: 'Cloud Computing gap identified in your team (3 members insufficient).', date: addDays(-3), isRead: true, type: 'recommendation' }
];

export const INITIAL_ROLE_SKILLS = [
  { role: 'Senior Frontend Developer', requiredSkills: [{ name: 'React', minLevel: 'Expert' }, { name: 'Java', minLevel: 'Intermediate' }, { name: 'Docker', minLevel: 'Intermediate' }] },
  { role: 'Cloud Solutions Architect', requiredSkills: [{ name: 'Azure', minLevel: 'Expert' }, { name: 'Kubernetes', minLevel: 'Advanced' }, { name: 'Docker', minLevel: 'Advanced' }] },
  { role: 'DevOps Engineer', requiredSkills: [{ name: 'Docker', minLevel: 'Expert' }, { name: 'Kubernetes', minLevel: 'Advanced' }, { name: 'Azure', minLevel: 'Intermediate' }] }
];
