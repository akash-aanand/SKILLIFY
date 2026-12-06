// Deterministic seed generator for Skillify workforce data
// Uses a seeded Mulberry32 PRNG and dates relative to today so Active,
// Expiring Soon, and Expired certifications always appear.

function createRng(seed = 20261205) {
  let t = seed >>> 0;
  return function rng() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDateDaysOffset(baseDate, daysOffset) {
  const d = new Date(baseDate);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

function isoTimestampDaysOffset(baseDate, daysOffset, hour = 10) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export const LEVEL_VALUES = {
  Beginner: 25,
  Intermediate: 50,
  Advanced: 75,
  Expert: 100,
};

export const LEVEL_LABELS = {
  25: 'Beginner',
  50: 'Intermediate',
  75: 'Advanced',
  100: 'Expert',
};

export function generateSeedData(referenceDate = new Date()) {
  const rng = createRng(42026);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;

  const skillCategories = [
    { id: 'sc_1', name: 'Programming Languages', createdAt: isoDateDaysOffset(referenceDate, -300) },
    { id: 'sc_2', name: 'Cloud & Infrastructure', createdAt: isoDateDaysOffset(referenceDate, -280) },
    { id: 'sc_3', name: 'Data & Analytics', createdAt: isoDateDaysOffset(referenceDate, -240) },
    { id: 'sc_4', name: 'AI/Machine Learning', createdAt: isoDateDaysOffset(referenceDate, -120) },
    { id: 'sc_5', name: 'DevOps', createdAt: isoDateDaysOffset(referenceDate, -150) },
    { id: 'sc_6', name: 'Cybersecurity', createdAt: isoDateDaysOffset(referenceDate, -22) },
    { id: 'sc_7', name: 'Soft Skills', createdAt: isoDateDaysOffset(referenceDate, -200) },
  ];

  const certCategories = [
    { id: 'cc_1', name: 'Cloud Computing', createdAt: isoDateDaysOffset(referenceDate, -300) },
    { id: 'cc_2', name: 'Software Engineering', createdAt: isoDateDaysOffset(referenceDate, -280) },
    { id: 'cc_3', name: 'Data & AI', createdAt: isoDateDaysOffset(referenceDate, -140) },
    { id: 'cc_4', name: 'DevOps & Containers', createdAt: isoDateDaysOffset(referenceDate, -80) },
    { id: 'cc_5', name: 'Security & Networking', createdAt: isoDateDaysOffset(referenceDate, -18) },
    { id: 'cc_6', name: 'Project Management', createdAt: isoDateDaysOffset(referenceDate, -250) },
  ];

  const certCatalogue = [
    { id: 'cat_1', name: 'Microsoft Azure Fundamentals', provider: 'Microsoft', validityMonths: 24, categoryId: 'cc_1' },
    { id: 'cat_2', name: 'AZ-104: Microsoft Azure Administrator', provider: 'Microsoft', validityMonths: 12, categoryId: 'cc_1' },
    { id: 'cat_3', name: 'AWS Certified Solutions Architect', provider: 'Amazon Web Services', validityMonths: 36, categoryId: 'cc_1' },
    { id: 'cat_4', name: 'React Advanced Certification', provider: 'Meta', validityMonths: 24, categoryId: 'cc_2' },
    { id: 'cat_5', name: 'Docker Certified Associate', provider: 'Docker', validityMonths: 24, categoryId: 'cc_4' },
    { id: 'cat_6', name: 'Certified Kubernetes Administrator (CKA)', provider: 'CNCF', validityMonths: 36, categoryId: 'cc_4' },
    { id: 'cat_7', name: 'AI-900: Microsoft Azure AI Fundamentals', provider: 'Microsoft', validityMonths: 24, categoryId: 'cc_3' },
    { id: 'cat_8', name: 'Power BI Data Analyst Associate', provider: 'Microsoft', validityMonths: 12, categoryId: 'cc_3' },
    { id: 'cat_9', name: 'PMP - Project Management Professional', provider: 'PMI', validityMonths: 36, categoryId: 'cc_6' },
    { id: 'cat_10', name: 'Cisco Certified Network Associate (CCNA)', provider: 'Cisco', validityMonths: 36, categoryId: 'cc_5' },
    { id: 'cat_11', name: 'Certified Information Systems Security Professional (CISSP)', provider: '(ISC)²', validityMonths: 36, categoryId: 'cc_5' },
  ];

  // 11 named demo users (preserving IDs; Shreyasi Dey is Admin; Shreya Sinha manages exactly 8 reports)
  const namedUsers = [
    {
      id: '159838',
      name: 'Shreyasi Dey',
      email: 'shreyasi.dey@skillify.com',
      role: 'ADMIN',
      department: 'Others',
      designation: 'HR Director & Admin',
      managerId: null,
      manager: 'Executive Board',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -340),
      joinedDate: isoDateDaysOffset(referenceDate, -340),
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      phone: '+91 98765 43200',
      location: 'Bengaluru, India',
    },
    {
      id: '159834',
      name: 'Shreya Sinha',
      email: 'shreya.sinha@skillify.com',
      role: 'MANAGER',
      department: 'Technology',
      designation: 'Engineering Lead',
      managerId: '159838',
      manager: 'Shreyasi Dey',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -320),
      joinedDate: isoDateDaysOffset(referenceDate, -320),
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      phone: '+91 98765 43201',
      location: 'Bengaluru, India',
    },
    // 8 direct reports of Shreya Sinha (159834)
    {
      id: '160122',
      name: 'Tanisha Khandelwal',
      email: 'tanisha.k@skillify.com',
      role: 'EMPLOYEE',
      department: 'Technology',
      designation: 'Senior Frontend Developer',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -240),
      joinedDate: isoDateDaysOffset(referenceDate, -240),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      phone: '+91 98765 43210',
      location: 'Bhubaneswar, India',
    },
    {
      id: '159823',
      name: 'Smita Nibedita',
      email: 'smita.n@skillify.com',
      role: 'EMPLOYEE',
      department: 'Technology',
      designation: 'Cloud Solutions Architect',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -210),
      joinedDate: isoDateDaysOffset(referenceDate, -210),
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      phone: '+91 98765 43211',
      location: 'Hyderabad, India',
    },
    {
      id: '159859',
      name: 'Sameera Kar',
      email: 'sameera.kar@skillify.com',
      role: 'EMPLOYEE',
      department: 'Technology',
      designation: 'DevOps Engineer',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -170),
      joinedDate: isoDateDaysOffset(referenceDate, -170),
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150',
      phone: '+91 98765 43212',
      location: 'Pune, India',
    },
    {
      id: '159893',
      name: 'Swati Samantaray',
      email: 'swati.s@skillify.com',
      role: 'EMPLOYEE',
      department: 'Consulting',
      designation: 'Data Specialist',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -110),
      joinedDate: isoDateDaysOffset(referenceDate, -110),
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      phone: '+91 98765 43213',
      location: 'Mumbai, India',
    },
    {
      id: '159832',
      name: 'Simran Mishra',
      email: 'simran.m@skillify.com',
      role: 'EMPLOYEE',
      department: 'Consulting',
      designation: 'AI Systems Engineer',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -80),
      joinedDate: isoDateDaysOffset(referenceDate, -80),
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      phone: '+91 98765 43214',
      location: 'Bengaluru, India',
    },
    {
      id: '159835',
      name: 'Sweta Sahu',
      email: 'sweta.sahu@skillify.com',
      role: 'EMPLOYEE',
      department: 'Operations',
      designation: 'Project Manager',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -50),
      joinedDate: isoDateDaysOffset(referenceDate, -50),
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
      phone: '+91 98765 43215',
      location: 'Delhi NCR, India',
    },
    {
      id: '159829',
      name: 'Priyanka Priyadarsani Panigrahy',
      email: 'priyanka.p@skillify.com',
      role: 'EMPLOYEE',
      department: 'Technology',
      designation: 'Backend Specialist',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -24),
      joinedDate: isoDateDaysOffset(referenceDate, -24),
      avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150',
      phone: '+91 98765 43216',
      location: 'Hyderabad, India',
    },
    {
      id: '159830',
      name: 'Itismita Choudhury',
      email: 'itismita.c@skillify.com',
      role: 'EMPLOYEE',
      department: 'Consulting',
      designation: 'Security Consultant',
      managerId: '159834',
      manager: 'Shreya Sinha',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -14),
      joinedDate: isoDateDaysOffset(referenceDate, -14),
      avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150',
      phone: '+91 98765 43217',
      location: 'Bengaluru, India',
    },
    // 11th named user reports to secondary manager so Shreya Sinha keeps exactly 8 reports
    {
      id: '159821',
      name: 'Trisha Mukherjee',
      email: 'trisha.m@skillify.com',
      role: 'EMPLOYEE',
      department: 'Operations',
      designation: 'Business Analyst',
      managerId: '160201',
      manager: 'Vikram Nair',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -195),
      joinedDate: isoDateDaysOffset(referenceDate, -195),
      avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150',
      phone: '+91 98765 43218',
      location: 'Kolkata, India',
    },
  ];

  // Additional managers so generated users never inflate Shreya Sinha's 8 direct reports
  const extraManagers = [
    {
      id: '160201',
      name: 'Vikram Nair',
      email: 'vikram.nair@skillify.com',
      role: 'MANAGER',
      department: 'Operations',
      designation: 'Operations Practice Lead',
      managerId: '159838',
      manager: 'Shreyasi Dey',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -310),
      joinedDate: isoDateDaysOffset(referenceDate, -310),
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
    {
      id: '160202',
      name: 'Rohan Verma',
      email: 'rohan.verma@skillify.com',
      role: 'MANAGER',
      department: 'Consulting',
      designation: 'Consulting Director',
      managerId: '159838',
      manager: 'Shreyasi Dey',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -290),
      joinedDate: isoDateDaysOffset(referenceDate, -290),
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
    {
      id: '160203',
      name: 'Ananya Rao',
      email: 'ananya.rao@skillify.com',
      role: 'MANAGER',
      department: 'Technology',
      designation: 'Cloud Platform Lead',
      managerId: '159838',
      manager: 'Shreyasi Dey',
      status: 'Active',
      createdAt: isoDateDaysOffset(referenceDate, -260),
      joinedDate: isoDateDaysOffset(referenceDate, -260),
      avatar: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=150',
    },
  ];

  const firstNames = [
    'Aarav', 'Aditi', 'Akash', 'Anjali', 'Arjun', 'Bhavna', 'Chirag', 'Deepika',
    'Dev', 'Divya', 'Esha', 'Gaurav', 'Harsh', 'Ishaan', 'Jhanvi', 'Kabir',
    'Kavya', 'Kiran', 'Lakshmi', 'Manish', 'Meera', 'Neha', 'Nikhil', 'Pallavi',
    'Pranav', 'Pooja', 'Rahul', 'Riya', 'Siddharth', 'Sneha', 'Sourav', 'Tarun',
    'Utkarsh', 'Varun', 'Vidya', 'Yash', 'Zoya', 'Kunal', 'Nandini', 'Rishabh',
    'Sanya', 'Tanya', 'Vivek', 'Aisha', 'Karan', 'Shruti'
  ];
  const lastNames = [
    'Sharma', 'Patel', 'Gupta', 'Reddy', 'Joshi', 'Iyer', 'Menon', 'Bose',
    'Kulkarni', 'Deshmukh', 'Malhotra', 'Kapoor', 'Saxena', 'Banerjee', 'Chatterjee', 'Agarwal'
  ];

  const deptProfiles = [
    { dept: 'Consulting', weight: 21, designations: ['Data Specialist', 'AI Systems Engineer', 'Security Consultant', 'Strategy Consultant'] },
    { dept: 'Technology', weight: 14, designations: ['Senior Frontend Developer', 'Cloud Solutions Architect', 'DevOps Engineer', 'Backend Specialist'] },
    { dept: 'Operations', weight: 8, designations: ['Project Manager', 'Business Analyst', 'Operations Analyst'] },
    { dept: 'Others', weight: 5, designations: ['People Partner', 'Finance Analyst', 'Compliance Specialist'] },
  ];

  const deptPool = [];
  deptProfiles.forEach((d) => {
    for (let i = 0; i < d.weight; i++) deptPool.push(d);
  });

  const avatarPool = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  ];

  // Spread createdAt across last 12 months including recent 30d, 3m, 6m, 12m buckets
  const createdBuckets = [-5, -12, -22, -45, -75, -110, -145, -200, -260, -325];

  const generatedUsers = [];
  for (let i = 0; i < 46; i++) {
    const id = String(160300 + i);
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3 + randInt(0, 5)) % lastNames.length];
    const name = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}.${id.slice(-2)}@skillify.com`;
    const profile = deptPool[i % deptPool.length];
    const designation = profile.designations[i % profile.designations.length];
    const mgr = profile.dept === 'Technology'
      ? extraManagers[2]
      : profile.dept === 'Consulting'
      ? extraManagers[1]
      : extraManagers[0];
    const createdDaysAgo = createdBuckets[i % createdBuckets.length] - randInt(0, 8);
    const createdAt = isoDateDaysOffset(referenceDate, createdDaysAgo);
    // Keep 2 users inactive at the end so deactivation filtering works out of the box
    const status = i >= 44 ? 'Inactive' : 'Active';

    generatedUsers.push({
      id,
      name,
      email,
      role: 'EMPLOYEE',
      department: profile.dept,
      designation,
      managerId: mgr.id,
      manager: mgr.name,
      status,
      createdAt,
      joinedDate: createdAt,
      avatar: avatarPool[i % avatarPool.length],
      phone: `+91 98${randInt(100, 999)} ${randInt(10000, 99999)}`,
      location: pick(['Bengaluru, India', 'Hyderabad, India', 'Pune, India', 'Mumbai, India', 'Gurugram, India']),
    });
  }

  const users = [...namedUsers, ...extraManagers, ...generatedUsers];

  // Role requirements (designation/role -> [{skillName, requiredLevel}])
  const roleRequirements = {
    'Senior Frontend Developer': [
      { skillName: 'React', requiredLevel: 100 },
      { skillName: 'Java', requiredLevel: 50 },
      { skillName: 'Docker', requiredLevel: 50 },
      { skillName: 'Azure', requiredLevel: 50 },
    ],
    'Cloud Solutions Architect': [
      { skillName: 'Azure', requiredLevel: 100 },
      { skillName: 'Kubernetes', requiredLevel: 75 },
      { skillName: 'Docker', requiredLevel: 75 },
      { skillName: 'Cybersecurity', requiredLevel: 50 },
    ],
    'DevOps Engineer': [
      { skillName: 'Docker', requiredLevel: 100 },
      { skillName: 'Kubernetes', requiredLevel: 75 },
      { skillName: 'Azure', requiredLevel: 75 },
      { skillName: 'Python', requiredLevel: 50 },
    ],
    'Data Specialist': [
      { skillName: 'SQL', requiredLevel: 100 },
      { skillName: 'Python', requiredLevel: 75 },
      { skillName: 'Power BI', requiredLevel: 75 },
      { skillName: 'Azure', requiredLevel: 50 },
    ],
    'AI Systems Engineer': [
      { skillName: 'Python', requiredLevel: 100 },
      { skillName: 'AI/ML', requiredLevel: 75 },
      { skillName: 'SQL', requiredLevel: 50 },
      { skillName: 'Azure', requiredLevel: 50 },
    ],
    'Project Manager': [
      { skillName: 'Agile Leadership', requiredLevel: 75 },
      { skillName: 'SQL', requiredLevel: 50 },
      { skillName: 'Power BI', requiredLevel: 50 },
    ],
    'Backend Specialist': [
      { skillName: 'Java', requiredLevel: 100 },
      { skillName: 'SQL', requiredLevel: 75 },
      { skillName: 'Docker', requiredLevel: 75 },
      { skillName: 'Kubernetes', requiredLevel: 50 },
    ],
    'Security Consultant': [
      { skillName: 'Cybersecurity', requiredLevel: 100 },
      { skillName: 'Azure', requiredLevel: 75 },
      { skillName: 'Python', requiredLevel: 50 },
    ],
    'Business Analyst': [
      { skillName: 'SQL', requiredLevel: 75 },
      { skillName: 'Power BI', requiredLevel: 75 },
      { skillName: 'Agile Leadership', requiredLevel: 50 },
    ],
    'Strategy Consultant': [
      { skillName: 'SQL', requiredLevel: 50 },
      { skillName: 'Agile Leadership', requiredLevel: 75 },
      { skillName: 'Power BI', requiredLevel: 50 },
    ],
    'Operations Analyst': [
      { skillName: 'SQL', requiredLevel: 75 },
      { skillName: 'Power BI', requiredLevel: 75 },
      { skillName: 'Agile Leadership', requiredLevel: 50 },
    ],
  };

  const skillCatalogDefs = [
    { name: 'Java', categoryId: 'sc_1' },
    { name: 'React', categoryId: 'sc_1' },
    { name: 'Python', categoryId: 'sc_1' },
    { name: 'SQL', categoryId: 'sc_3' },
    { name: 'Azure', categoryId: 'sc_2' },
    { name: 'Docker', categoryId: 'sc_5' },
    { name: 'Kubernetes', categoryId: 'sc_5' },
    { name: 'AI/ML', categoryId: 'sc_4' },
    { name: 'Cybersecurity', categoryId: 'sc_6' },
    { name: 'Power BI', categoryId: 'sc_3' },
    { name: 'Agile Leadership', categoryId: 'sc_7' },
  ];

  const categoryBySkill = Object.fromEntries(skillCatalogDefs.map((s) => [s.name, s.categoryId]));

  // Carefully curated skills for Shreya Sinha's 8 reports so averages and gaps are crisp and realistic
  const skills = [
    { id: 's1', userId: '160122', name: 'React', categoryId: 'sc_1', level: 100, yearsExp: 4, lastUsed: isoDateDaysOffset(referenceDate, -3), notes: 'Core frontend tech stack', createdAt: isoDateDaysOffset(referenceDate, -200) },
    { id: 's2', userId: '160122', name: 'Java', categoryId: 'sc_1', level: 75, yearsExp: 3, lastUsed: isoDateDaysOffset(referenceDate, -14), notes: 'Spring Boot APIs', createdAt: isoDateDaysOffset(referenceDate, -180) },
    { id: 's3', userId: '160122', name: 'Docker', categoryId: 'sc_5', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -30), notes: 'Containerization', createdAt: isoDateDaysOffset(referenceDate, -90) },
    { id: 's4', userId: '160122', name: 'SQL', categoryId: 'sc_3', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -20), notes: 'Reporting queries', createdAt: isoDateDaysOffset(referenceDate, -60) },

    { id: 's5', userId: '159823', name: 'Azure', categoryId: 'sc_2', level: 100, yearsExp: 5, lastUsed: isoDateDaysOffset(referenceDate, -2), notes: 'Architecting cloud infra', createdAt: isoDateDaysOffset(referenceDate, -190) },
    { id: 's6', userId: '159823', name: 'Kubernetes', categoryId: 'sc_5', level: 75, yearsExp: 3, lastUsed: isoDateDaysOffset(referenceDate, -6), notes: 'Cluster management', createdAt: isoDateDaysOffset(referenceDate, -120) },
    { id: 's7', userId: '159823', name: 'Docker', categoryId: 'sc_5', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -15), notes: 'Container runtime', createdAt: isoDateDaysOffset(referenceDate, -100) },

    { id: 's8', userId: '159859', name: 'Docker', categoryId: 'sc_5', level: 100, yearsExp: 4, lastUsed: isoDateDaysOffset(referenceDate, -4), notes: 'CI/CD pipeline integration', createdAt: isoDateDaysOffset(referenceDate, -150) },
    { id: 's9', userId: '159859', name: 'Kubernetes', categoryId: 'sc_5', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -18), notes: 'Helm charts', createdAt: isoDateDaysOffset(referenceDate, -85) },
    { id: 's10', userId: '159859', name: 'Azure', categoryId: 'sc_2', level: 25, yearsExp: 1, lastUsed: isoDateDaysOffset(referenceDate, -40), notes: 'AKS basics', createdAt: isoDateDaysOffset(referenceDate, -45) },

    { id: 's11', userId: '159893', name: 'SQL', categoryId: 'sc_3', level: 100, yearsExp: 4, lastUsed: isoDateDaysOffset(referenceDate, -2), notes: 'Complex analytics queries', createdAt: isoDateDaysOffset(referenceDate, -105) },
    { id: 's12', userId: '159893', name: 'Python', categoryId: 'sc_1', level: 75, yearsExp: 3, lastUsed: isoDateDaysOffset(referenceDate, -7), notes: 'Pandas & ETL pipelines', createdAt: isoDateDaysOffset(referenceDate, -95) },
    { id: 's13', userId: '159893', name: 'Power BI', categoryId: 'sc_3', level: 75, yearsExp: 3, lastUsed: isoDateDaysOffset(referenceDate, -10), notes: 'Executive dashboards', createdAt: isoDateDaysOffset(referenceDate, -70) },

    { id: 's14', userId: '159832', name: 'Python', categoryId: 'sc_1', level: 100, yearsExp: 4, lastUsed: isoDateDaysOffset(referenceDate, -1), notes: 'LLM fine-tuning', createdAt: isoDateDaysOffset(referenceDate, -75) },
    { id: 's15', userId: '159832', name: 'AI/ML', categoryId: 'sc_4', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -5), notes: 'RAG pipelines', createdAt: isoDateDaysOffset(referenceDate, -50) },
    { id: 's16', userId: '159832', name: 'React', categoryId: 'sc_1', level: 50, yearsExp: 1, lastUsed: isoDateDaysOffset(referenceDate, -25), notes: 'Internal AI workbench UI', createdAt: isoDateDaysOffset(referenceDate, -25) },

    { id: 's17', userId: '159835', name: 'Agile Leadership', categoryId: 'sc_7', level: 100, yearsExp: 5, lastUsed: isoDateDaysOffset(referenceDate, -2), notes: 'Delivery governance', createdAt: isoDateDaysOffset(referenceDate, -48) },
    { id: 's18', userId: '159835', name: 'SQL', categoryId: 'sc_3', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -19), notes: 'Sprint metrics', createdAt: isoDateDaysOffset(referenceDate, -40) },
    { id: 's19', userId: '159835', name: 'Power BI', categoryId: 'sc_3', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -12), notes: 'Stakeholder reporting', createdAt: isoDateDaysOffset(referenceDate, -30) },

    { id: 's20', userId: '159829', name: 'Java', categoryId: 'sc_1', level: 100, yearsExp: 5, lastUsed: isoDateDaysOffset(referenceDate, -1), notes: 'Microservices architecture', createdAt: isoDateDaysOffset(referenceDate, -22) },
    { id: 's21', userId: '159829', name: 'SQL', categoryId: 'sc_3', level: 75, yearsExp: 4, lastUsed: isoDateDaysOffset(referenceDate, -8), notes: 'PostgreSQL tuning', createdAt: isoDateDaysOffset(referenceDate, -18) },
    { id: 's22', userId: '159829', name: 'Docker', categoryId: 'sc_5', level: 25, yearsExp: 1, lastUsed: isoDateDaysOffset(referenceDate, -15), notes: 'Local compose setups', createdAt: isoDateDaysOffset(referenceDate, -10) },

    { id: 's23', userId: '159830', name: 'Cybersecurity', categoryId: 'sc_6', level: 50, yearsExp: 2, lastUsed: isoDateDaysOffset(referenceDate, -4), notes: 'Threat modeling & IAM', createdAt: isoDateDaysOffset(referenceDate, -12) },
    { id: 's24', userId: '159830', name: 'Python', categoryId: 'sc_1', level: 25, yearsExp: 1, lastUsed: isoDateDaysOffset(referenceDate, -11), notes: 'Security automation scripts', createdAt: isoDateDaysOffset(referenceDate, -9) },
    { id: 's25', userId: '159830', name: 'Azure', categoryId: 'sc_2', level: 25, yearsExp: 1, lastUsed: isoDateDaysOffset(referenceDate, -7), notes: 'Cloud posture review', createdAt: isoDateDaysOffset(referenceDate, -7) },
  ];

  // Generate skills for remaining users
  let skillSeq = 26;
  const levels = [25, 50, 75, 100];
  for (const u of users) {
    if (skills.some((s) => s.userId === u.id) || u.role === 'ADMIN') continue;
    const count = randInt(3, 5);
    const chosen = new Set();
    const roleReqs = roleRequirements[u.designation] || [];
    for (const req of roleReqs) {
      if (chosen.size >= count) break;
      chosen.add(req.skillName);
    }
    while (chosen.size < count) {
      chosen.add(pick(skillCatalogDefs).name);
    }
    for (const skillName of chosen) {
      const catId = categoryBySkill[skillName] || 'sc_1';
      skills.push({
        id: `s${skillSeq++}`,
        userId: u.id,
        name: skillName,
        categoryId: catId,
        level: pick(levels),
        yearsExp: randInt(1, 7),
        lastUsed: isoDateDaysOffset(referenceDate, -randInt(1, 60)),
        notes: `${skillName} applied in ${u.department} engagements`,
        createdAt: isoDateDaysOffset(referenceDate, -randInt(3, 300)),
      });
    }
  }

  // Certifications (status NEVER stored; always computed from expiryDate)
  const certifications = [
    { id: 'c1', userId: '160122', name: 'Microsoft Azure Fundamentals', issuer: 'Microsoft', categoryId: 'cc_1', credentialId: 'AZ-900-88492', issueDate: isoDateDaysOffset(referenceDate, -320), expiryDate: isoDateDaysOffset(referenceDate, 45), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -320) },
    { id: 'c2', userId: '160122', name: 'React Advanced Certification', issuer: 'Meta', categoryId: 'cc_2', credentialId: 'META-RCT-3921', issueDate: isoDateDaysOffset(referenceDate, -18), expiryDate: isoDateDaysOffset(referenceDate, 400), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -18) },
    { id: 'c3', userId: '159823', name: 'AZ-104: Microsoft Azure Administrator', issuer: 'Microsoft', categoryId: 'cc_1', credentialId: 'AZ-104-55421', issueDate: isoDateDaysOffset(referenceDate, -385), expiryDate: isoDateDaysOffset(referenceDate, -20), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -385) },
    { id: 'c4', userId: '159823', name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', categoryId: 'cc_1', credentialId: 'AWS-SAA-9021', issueDate: isoDateDaysOffset(referenceDate, -150), expiryDate: isoDateDaysOffset(referenceDate, 300), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -150) },
    { id: 'c5', userId: '159859', name: 'Docker Certified Associate', issuer: 'Docker', categoryId: 'cc_4', credentialId: 'DCA-88912', issueDate: isoDateDaysOffset(referenceDate, -305), expiryDate: isoDateDaysOffset(referenceDate, 60), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -305) },
    { id: 'c6', userId: '159859', name: 'Certified Kubernetes Administrator (CKA)', issuer: 'CNCF', categoryId: 'cc_4', credentialId: 'CKA-77123', issueDate: isoDateDaysOffset(referenceDate, -45), expiryDate: isoDateDaysOffset(referenceDate, 680), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -45) },
    { id: 'c7', userId: '159832', name: 'AI-900: Microsoft Azure AI Fundamentals', issuer: 'Microsoft', categoryId: 'cc_3', credentialId: 'AI-900-4412', issueDate: isoDateDaysOffset(referenceDate, -70), expiryDate: isoDateDaysOffset(referenceDate, 500), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -70) },
    { id: 'c8', userId: '159835', name: 'PMP - Project Management Professional', issuer: 'PMI', categoryId: 'cc_6', credentialId: 'PMP-99201', issueDate: isoDateDaysOffset(referenceDate, -190), expiryDate: isoDateDaysOffset(referenceDate, 250), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -190) },
    { id: 'c9', userId: '159830', name: 'Cisco Certified Network Associate (CCNA)', issuer: 'Cisco', categoryId: 'cc_5', credentialId: 'CCNA-11029', issueDate: isoDateDaysOffset(referenceDate, -460), expiryDate: isoDateDaysOffset(referenceDate, -95), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -460) },
    { id: 'c10', userId: '159893', name: 'Power BI Data Analyst Associate', issuer: 'Microsoft', categoryId: 'cc_3', credentialId: 'PL-300-3392', issueDate: isoDateDaysOffset(referenceDate, -100), expiryDate: isoDateDaysOffset(referenceDate, 180), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -100) },
    { id: 'c11', userId: '159829', name: 'Oracle Certified Professional: Java SE', issuer: 'Oracle', categoryId: 'cc_2', credentialId: 'OCP-44019', issueDate: isoDateDaysOffset(referenceDate, -22), expiryDate: isoDateDaysOffset(referenceDate, 540), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -22) },
    { id: 'c12', userId: '159829', name: 'AWS Certified Developer', issuer: 'Amazon Web Services', categoryId: 'cc_1', credentialId: 'AWS-DVA-1834', issueDate: isoDateDaysOffset(referenceDate, -330), expiryDate: isoDateDaysOffset(referenceDate, 28), proofUrl: '/sample-cert.pdf', lastReminderAt: null, createdAt: isoDateDaysOffset(referenceDate, -330) },
  ];

  let certSeq = 13;
  // Give ~78% of remaining active users 1-2 certifications with varied Active / Expiring Soon / Expired dates
  for (const u of users) {
    if (certifications.some((c) => c.userId === u.id) || u.role === 'ADMIN') continue;
    if (rng() > 0.78) continue; // ~22% without certs so completion rate < 100% and realistic
    const numCerts = rng() > 0.65 ? 2 : 1;
    for (let k = 0; k < numCerts; k++) {
      const catEntry = certCatalogue[(certSeq + k) % certCatalogue.length];
      const bucketRoll = rng();
      let expiryOffset;
      if (bucketRoll < 0.12) {
        expiryOffset = -randInt(5, 80); // Expired
      } else if (bucketRoll < 0.28) {
        expiryOffset = randInt(7, 82); // Expiring Soon
      } else {
        expiryOffset = randInt(110, 620); // Active
      }
      const issueDaysAgo = randInt(5, 340);
      const issueDate = isoDateDaysOffset(referenceDate, -issueDaysAgo);
      certifications.push({
        id: `c${certSeq++}`,
        userId: u.id,
        name: catEntry.name,
        issuer: catEntry.provider,
        categoryId: catEntry.categoryId,
        credentialId: `${catEntry.provider.slice(0, 3).toUpperCase()}-${randInt(10000, 99999)}`,
        issueDate,
        expiryDate: isoDateDaysOffset(referenceDate, expiryOffset),
        proofUrl: '/sample-cert.pdf',
        lastReminderAt: null,
        createdAt: issueDate,
      });
    }
  }

  const courses = [
    {
      id: 'tr1',
      title: 'Azure Cloud Architecture Deep Dive',
      provider: 'Microsoft',
      level: 'Advanced',
      duration: '12 Hours',
      skillName: 'Azure',
      linkedCert: 'AZ-104: Microsoft Azure Administrator',
      description: 'Master cloud-native infrastructure, AKS networking, scalability, and enterprise security designs.',
      url: '#azure-deep-dive',
    },
    {
      id: 'tr2',
      title: 'Kubernetes & Container Orchestration',
      provider: 'CNCF',
      level: 'Intermediate',
      duration: '18 Hours',
      skillName: 'Kubernetes',
      linkedCert: 'Certified Kubernetes Administrator (CKA)',
      description: 'Production cluster deployments, RBAC, autoscaling, and observability patterns.',
      url: '#k8s-mastery',
    },
    {
      id: 'tr3',
      title: 'Enterprise AI & LLM Engineering',
      provider: 'Deloitte Learning',
      level: 'Advanced',
      duration: '16 Hours',
      skillName: 'AI/ML',
      linkedCert: 'AI-900: Microsoft Azure AI Fundamentals',
      description: 'Practical RAG architectures, evaluation harnesses, and safe enterprise LLM deployment.',
      url: '#ai-engineering',
    },
    {
      id: 'tr4',
      title: 'Cloud Security & Zero Trust Essentials',
      provider: '(ISC)²',
      level: 'Intermediate',
      duration: '14 Hours',
      skillName: 'Cybersecurity',
      linkedCert: 'Certified Information Systems Security Professional (CISSP)',
      description: 'Identity posture, threat modeling, and cloud compliance controls across workloads.',
      url: '#cloud-security',
    },
    {
      id: 'tr5',
      title: 'Docker & CI/CD Pipelines Bootcamp',
      provider: 'Udemy',
      level: 'Beginner',
      duration: '10 Hours',
      skillName: 'Docker',
      linkedCert: 'Docker Certified Associate',
      description: 'Multi-stage builds, container security scanning, and automated delivery pipelines.',
      url: '#docker-bootcamp',
    },
    {
      id: 'tr6',
      title: 'Complete React & TypeScript Architecture',
      provider: 'Meta',
      level: 'Intermediate',
      duration: '24 Hours',
      skillName: 'React',
      linkedCert: 'React Advanced Certification',
      description: 'Build resilient enterprise frontend applications with modern hooks and state patterns.',
      url: '#react-arch',
    },
    {
      id: 'tr7',
      title: 'Enterprise SQL & Data Modeling',
      provider: 'Coursera',
      level: 'Intermediate',
      duration: '15 Hours',
      skillName: 'SQL',
      linkedCert: 'Power BI Data Analyst Associate',
      description: 'Query optimization, analytical window functions, and star-schema data marts.',
      url: '#sql-modeling',
    },
    {
      id: 'tr8',
      title: 'Python for Automation & Data Engineering',
      provider: 'Coursera',
      level: 'Intermediate',
      duration: '20 Hours',
      skillName: 'Python',
      linkedCert: null,
      description: 'Build production ETL pipelines, typed APIs, and automated quality checks in Python.',
      url: '#python-data',
    },
  ];

  // Training assignments across Shreya's 8 reports + wider org
  const assignments = [
    // Tanisha (160122) avg = 80% -> On Track
    { id: 'a1', courseId: 'tr1', userId: '160122', assignedBy: '159834', status: 'InProgress', progress: 60, assignedAt: isoDateDaysOffset(referenceDate, -18) },
    { id: 'a2', courseId: 'tr6', userId: '160122', assignedBy: '159834', status: 'Completed', progress: 100, assignedAt: isoDateDaysOffset(referenceDate, -55) },
    // Smita (159823) avg = 85% -> On Track
    { id: 'a3', courseId: 'tr2', userId: '159823', assignedBy: '159834', status: 'Completed', progress: 100, assignedAt: isoDateDaysOffset(referenceDate, -70) },
    { id: 'a4', courseId: 'tr4', userId: '159823', assignedBy: '159834', status: 'InProgress', progress: 70, assignedAt: isoDateDaysOffset(referenceDate, -12) },
    // Sameera (159859) avg = 60% -> Learning
    { id: 'a5', courseId: 'tr1', userId: '159859', assignedBy: '159834', status: 'InProgress', progress: 60, assignedAt: isoDateDaysOffset(referenceDate, -25) },
    // Swati (159893) avg = 75% -> On Track
    { id: 'a6', courseId: 'tr1', userId: '159893', assignedBy: '159834', status: 'InProgress', progress: 75, assignedAt: isoDateDaysOffset(referenceDate, -20) },
    // Simran (159832) avg = 55% -> Learning
    { id: 'a7', courseId: 'tr3', userId: '159832', assignedBy: '159834', status: 'InProgress', progress: 55, assignedAt: isoDateDaysOffset(referenceDate, -15) },
    // Sweta (159835) avg = 80% -> On Track
    { id: 'a8', courseId: 'tr7', userId: '159835', assignedBy: '159834', status: 'InProgress', progress: 80, assignedAt: isoDateDaysOffset(referenceDate, -40) },
    // Priyanka (159829) avg = 35% -> Needs Support
    { id: 'a9', courseId: 'tr5', userId: '159829', assignedBy: '159834', status: 'InProgress', progress: 35, assignedAt: isoDateDaysOffset(referenceDate, -9) },
    // Itismita (159830) avg = 20% -> Needs Support
    { id: 'a10', courseId: 'tr4', userId: '159830', assignedBy: '159834', status: 'InProgress', progress: 40, assignedAt: isoDateDaysOffset(referenceDate, -6) },
    { id: 'a11', courseId: 'tr1', userId: '159830', assignedBy: '159834', status: 'NotStarted', progress: 0, assignedAt: isoDateDaysOffset(referenceDate, -2) },
  ];

  let assignSeq = 12;
  for (const u of generatedUsers) {
    if (u.status === 'Inactive' || rng() > 0.5) continue;
    const course = courses[assignSeq % courses.length];
    const progress = pick([0, 25, 50, 75, 100]);
    const status = progress === 0 ? 'NotStarted' : progress === 100 ? 'Completed' : 'InProgress';
    assignments.push({
      id: `a${assignSeq++}`,
      courseId: course.id,
      userId: u.id,
      assignedBy: u.managerId || '159838',
      status,
      progress,
      assignedAt: isoDateDaysOffset(referenceDate, -randInt(2, 160)),
    });
  }

  const notifications = [
    {
      id: 'n1',
      userId: '160122',
      type: 'expiry',
      title: 'Certification Expiring Soon',
      body: 'Your Microsoft Azure Fundamentals certification expires in 45 days. Schedule renewal to stay compliant.',
      link: '/certifications',
      read: false,
      createdAt: isoTimestampDaysOffset(referenceDate, -1, 9),
    },
    {
      id: 'n2',
      userId: '160122',
      type: 'training',
      title: 'Training Assigned',
      body: 'Shreya Sinha assigned Azure Cloud Architecture Deep Dive to your learning path.',
      link: '/learning-path',
      read: false,
      createdAt: isoTimestampDaysOffset(referenceDate, -2, 14),
    },
    {
      id: 'n3',
      userId: '159834',
      type: 'recommendation',
      title: 'Team Skill Gap Alert',
      body: 'Cloud Infrastructure (Azure) and Kubernetes gaps detected across your direct reports.',
      link: '/team-skills',
      read: false,
      createdAt: isoTimestampDaysOffset(referenceDate, -1, 11),
    },
    {
      id: 'n4',
      userId: '159838',
      type: 'expiry',
      title: 'Expiring Certifications Watchlist',
      body: 'Multiple certifications across Technology and Consulting expire within the next 90 days.',
      link: '/reports',
      read: false,
      createdAt: isoTimestampDaysOffset(referenceDate, -1, 8),
    },
  ];

  const alertRules = {
    reminderDays: [90, 60, 30],
    enabled: true,
  };

  const supportTickets = [
    {
      id: 't1',
      userId: '160122',
      subject: 'AZ-900 Exam Voucher Request',
      category: 'Certification Voucher',
      priority: 'Normal',
      description: 'Requesting an enterprise exam voucher for upcoming Azure Fundamentals renewal.',
      status: 'Open',
      createdAt: isoTimestampDaysOffset(referenceDate, -4, 15),
    },
  ];

  return {
    users,
    skillCategories,
    certCategories,
    certCatalogue,
    skills,
    certifications,
    courses,
    assignments,
    notifications,
    roleRequirements,
    alertRules,
    supportTickets,
  };
}

// Allow direct CLI execution (`node scripts/seed.js`) for quick verification
const isMain = typeof process !== 'undefined' && process.argv?.[1]?.endsWith('seed.js');
if (isMain) {
  const data = generateSeedData();
  const shreyaReports = data.users.filter((u) => u.managerId === '159834');
  console.log('Seed summary:', {
    users: data.users.length,
    activeUsers: data.users.filter((u) => u.status === 'Active').length,
    shreyaReports: shreyaReports.length,
    skillCategories: data.skillCategories.length,
    certCategories: data.certCategories.length,
    certCatalogue: data.certCatalogue.length,
    skills: data.skills.length,
    certifications: data.certifications.length,
    courses: data.courses.length,
    assignments: data.assignments.length,
  });
}
