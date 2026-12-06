// Pure, unit-testable selectors over the Skillify store state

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

export const CHART_PALETTE = ['#0F4A28', '#15803D', '#22A04B', '#86D19A', '#E4EBE6'];

export function toNumericLevel(level) {
  if (typeof level === 'number') return level;
  return LEVEL_VALUES[level] ?? 25;
}

export function toLevelLabel(level) {
  if (typeof level === 'string' && LEVEL_VALUES[level]) return level;
  const num = Number(level);
  if (num >= 100) return 'Expert';
  if (num >= 75) return 'Advanced';
  if (num >= 50) return 'Intermediate';
  return 'Beginner';
}

function startOfDay(dateInput) {
  if (!dateInput) return null;
  const d = dateInput instanceof Date ? new Date(dateInput) : new Date(`${String(dateInput).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysUntil(dateStr, today = new Date()) {
  const target = startOfDay(dateStr);
  const base = startOfDay(today);
  if (!target || !base) return 999;
  return Math.round((target.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
}

export function certStatus(cert, today = new Date()) {
  if (!cert?.expiryDate) return 'Active';
  const remaining = daysUntil(cert.expiryDate, today);
  if (remaining < 0) return 'Expired';
  if (remaining <= 90) return 'Expiring Soon';
  return 'Active';
}

export function certStatusMeta(cert, today = new Date()) {
  const status = certStatus(cert, today);
  const daysRemaining = cert?.expiryDate ? daysUntil(cert.expiryDate, today) : 999;
  if (status === 'Expired') {
    return { status, daysRemaining, label: 'Expired', variant: 'danger' };
  }
  if (status === 'Expiring Soon') {
    return { status, daysRemaining, label: `Expiring (${daysRemaining}d)`, variant: 'warning' };
  }
  return { status, daysRemaining, label: 'Active', variant: 'success' };
}

export function memberStatus(progress) {
  const val = Number(progress) || 0;
  if (val >= 70) return 'On Track';
  if (val >= 50) return 'Learning';
  return 'Needs Support';
}

export function memberStatusVariant(status) {
  if (status === 'On Track') return 'success';
  if (status === 'Learning') return 'info';
  return 'danger';
}

export const DATE_RANGES = [
  { value: '30d', label: 'Last 30 Days', days: 30 },
  { value: '3m', label: 'Last 3 Months', days: 90 },
  { value: '6m', label: 'Last 6 Months', days: 180 },
  { value: '12m', label: 'Last 12 Months', days: 365 },
];

export function rangeDays(range) {
  return DATE_RANGES.find((r) => r.value === range)?.days ?? 180;
}

export function rangeLabel(range) {
  return DATE_RANGES.find((r) => r.value === range)?.label ?? 'Last 6 Months';
}

export function isWithinRange(dateStr, range, today = new Date()) {
  if (!dateStr) return false;
  const d = startOfDay(dateStr);
  const now = startOfDay(today);
  if (!d || !now) return false;
  const diffDays = Math.round((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= rangeDays(range);
}

export function activeUsers(state) {
  return (state?.users || []).filter((u) => u.status !== 'Inactive');
}

export function teamMembers(state, managerId) {
  const active = activeUsers(state);
  if (!managerId) return [];
  return active.filter((u) => u.managerId === managerId);
}

export function certStatusCounts(stateOrCerts, userIds, today = new Date()) {
  let certs;
  if (Array.isArray(stateOrCerts)) {
    certs = stateOrCerts;
  } else {
    const activeIds = new Set(activeUsers(stateOrCerts).map((u) => u.id));
    certs = (stateOrCerts?.certifications || []).filter((c) => activeIds.has(c.userId));
  }

  if (userIds) {
    const allowed = userIds instanceof Set ? userIds : new Set(userIds);
    certs = certs.filter((c) => allowed.has(c.userId));
  }

  let active = 0;
  let expiringSoon = 0;
  let expired = 0;

  for (const cert of certs) {
    const status = certStatus(cert, today);
    if (status === 'Active') active += 1;
    else if (status === 'Expiring Soon') expiringSoon += 1;
    else expired += 1;
  }

  return {
    active,
    expiringSoon,
    expired,
    total: active + expiringSoon + expired,
  };
}

export function teamSkillAverages(state, managerId) {
  const members = teamMembers(state, managerId);
  const memberIds = new Set(members.map((m) => m.id));
  const teamSkills = (state?.skills || []).filter((s) => memberIds.has(s.userId));

  const map = new Map();
  for (const sk of teamSkills) {
    const entry = map.get(sk.name) || { name: sk.name, total: 0, users: new Set(), categoryId: sk.categoryId };
    entry.total += toNumericLevel(sk.level);
    entry.users.add(sk.userId);
    map.set(sk.name, entry);
  }

  return Array.from(map.values())
    .map((e) => ({
      name: e.name,
      average: Math.round(e.total / e.users.size),
      memberCount: e.users.size,
      categoryId: e.categoryId,
    }))
    .sort((a, b) => b.average - a.average || b.memberCount - a.memberCount);
}

export function teamSkillGaps(state, managerId) {
  const members = teamMembers(state, managerId);
  const requirements = state?.roleRequirements || {};
  const skills = state?.skills || [];

  const gapMap = new Map();

  for (const member of members) {
    const roleReqs = requirements[member.designation] || requirements[member.role] || [];
    const memberSkills = skills.filter((s) => s.userId === member.id);

    for (const req of roleReqs) {
      const required = toNumericLevel(req.requiredLevel);
      const found = memberSkills.find((s) => s.name.toLowerCase() === req.skillName.toLowerCase());
      const current = found ? toNumericLevel(found.level) : 0;

      const entry = gapMap.get(req.skillName) || {
        skillName: req.skillName,
        requiredSum: 0,
        currentSum: 0,
        count: 0,
        affectedMembers: 0,
      };
      entry.requiredSum += required;
      entry.currentSum += current;
      entry.count += 1;
      if (current < required) entry.affectedMembers += 1;
      gapMap.set(req.skillName, entry);
    }
  }

  return Array.from(gapMap.values())
    .map((e) => {
      const requiredAvg = Math.round(e.requiredSum / e.count);
      const currentAvg = Math.round(e.currentSum / e.count);
      const gap = Math.max(0, requiredAvg - currentAvg);
      return {
        skillName: e.skillName,
        requiredAvg,
        currentAvg,
        gap,
        affectedMembers: e.affectedMembers,
      };
    })
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap || b.affectedMembers - a.affectedMembers)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function teamMemberSummaries(state, managerId, today = new Date()) {
  const members = teamMembers(state, managerId);
  const skills = state?.skills || [];
  const certs = state?.certifications || [];
  const assignments = state?.assignments || [];

  return members.map((member) => {
    const mSkills = skills
      .filter((s) => s.userId === member.id)
      .sort((a, b) => toNumericLevel(b.level) - toNumericLevel(a.level));
    const keySkills = mSkills.slice(0, 2).map((s) => s.name);

    const mCerts = certs.filter((c) => c.userId === member.id);
    const activeCertCount = mCerts.filter((c) => certStatus(c, today) === 'Active').length;

    const mAssignments = assignments.filter((a) => a.userId === member.id);
    const avgProgress = mAssignments.length
      ? Math.round(mAssignments.reduce((sum, a) => sum + (Number(a.progress) || 0), 0) / mAssignments.length)
      : 0;

    const status = memberStatus(avgProgress);

    return {
      ...member,
      skills: mSkills,
      keySkills,
      certifications: mCerts,
      certCount: mCerts.length,
      activeCertCount,
      assignments: mAssignments,
      avgProgress,
      status,
    };
  });
}

export function teamStats(state, managerId, range = '6m', today = new Date()) {
  const members = teamMembers(state, managerId);
  const memberIds = new Set(members.map((m) => m.id));
  const certCounts = certStatusCounts(state, memberIds, today);
  const gaps = teamSkillGaps(state, managerId);

  const teamCerts = (state?.certifications || []).filter((c) => memberIds.has(c.userId));
  const teamAssignments = (state?.assignments || []).filter((a) => memberIds.has(a.userId));

  const trainingInProgress = teamAssignments.filter((a) => a.status === 'InProgress').length;
  const trainingsStartedInRange = teamAssignments.filter((a) => isWithinRange(a.assignedAt, range, today)).length;
  const certsIssuedInRange = teamCerts.filter((c) => isWithinRange(c.issueDate || c.createdAt, range, today)).length;
  const newMembersInRange = members.filter((m) => isWithinRange(m.createdAt, range, today)).length;

  return {
    teamMembers: members.length,
    newMembersInRange,
    activeCerts: certCounts.active,
    expiringSoonCerts: certCounts.expiringSoon,
    expiredCerts: certCounts.expired,
    totalCerts: certCounts.total,
    certsIssuedInRange,
    skillGaps: gaps.length,
    trainingInProgress,
    trainingsStartedInRange,
  };
}

export function expiringCerts(state, days = 90, today = new Date()) {
  const active = activeUsers(state);
  const userMap = new Map(active.map((u) => [u.id, u]));
  const certs = state?.certifications || [];

  return certs
    .filter((c) => userMap.has(c.userId))
    .map((c) => {
      const meta = certStatusMeta(c, today);
      return {
        ...c,
        user: userMap.get(c.userId),
        ...meta,
      };
    })
    .filter((c) => c.daysRemaining >= 0 && c.daysRemaining <= days)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);
}

export function orgStats(state, range = '6m', today = new Date()) {
  const active = activeUsers(state);
  const activeIds = new Set(active.map((u) => u.id));
  const skillCats = state?.skillCategories || [];
  const certCats = state?.certCategories || [];
  const certs = (state?.certifications || []).filter((c) => activeIds.has(c.userId));
  const assignments = (state?.assignments || []).filter((a) => activeIds.has(a.userId));

  const newEmployeesInRange = active.filter((u) => isWithinRange(u.createdAt, range, today)).length;
  const newEmployeesThisMonth = active.filter((u) => isWithinRange(u.createdAt, '30d', today)).length;
  const newSkillCatsInRange = skillCats.filter((c) => isWithinRange(c.createdAt, range, today)).length;
  const newCertCatsInRange = certCats.filter((c) => isWithinRange(c.createdAt, range, today)).length;

  const certCounts = certStatusCounts(state, activeIds, today);
  const certsIssuedInRange = certs.filter((c) => isWithinRange(c.issueDate || c.createdAt, range, today)).length;
  const trainingsStartedInRange = assignments.filter((a) => isWithinRange(a.assignedAt, range, today)).length;
  const expiringList = expiringCerts(state, 90, today);

  return {
    totalEmployees: active.length,
    newEmployeesInRange,
    newEmployeesThisMonth,
    skillCategoriesCount: skillCats.length,
    newSkillCatsInRange,
    certCategoriesCount: certCats.length,
    newCertCatsInRange,
    activeCertsCount: certCounts.active,
    expiringSoonCount: expiringList.length,
    expiredCount: certCounts.expired,
    totalCertsCount: certCounts.total,
    certsIssuedInRange,
    trainingsStartedInRange,
  };
}

export function departmentDistribution(state) {
  const active = activeUsers(state);
  const buckets = ['Consulting', 'Technology', 'Operations', 'Others'];
  const counts = Object.fromEntries(buckets.map((b) => [b, 0]));

  for (const user of active) {
    const dept = buckets.includes(user.department) ? user.department : 'Others';
    counts[dept] += 1;
  }

  const total = active.length || 1;
  return buckets.map((name, idx) => ({
    name,
    value: counts[name],
    percentage: Math.round((counts[name] / total) * 100),
    color: CHART_PALETTE[idx],
  }));
}

export function certCompletionRate(state, today = new Date()) {
  const active = activeUsers(state);
  const certs = state?.certifications || [];
  const certifiedUserIds = new Set(
    certs.filter((c) => certStatus(c, today) === 'Active').map((c) => c.userId)
  );

  const certifiedCount = active.filter((u) => certifiedUserIds.has(u.id)).length;
  const notCertifiedCount = Math.max(0, active.length - certifiedCount);
  const rate = active.length ? Math.round((certifiedCount / active.length) * 100) : 0;

  return {
    rate,
    certifiedCount,
    notCertifiedCount,
    totalActive: active.length,
    chartData: [
      { name: 'Certified', value: certifiedCount, color: '#0F4A28' },
      { name: 'Not Certified', value: notCertifiedCount, color: '#E4EBE6' },
    ],
  };
}

export function topSkillCategories(state) {
  const activeIds = new Set(activeUsers(state).map((u) => u.id));
  const categories = state?.skillCategories || [];
  const skills = (state?.skills || []).filter((s) => activeIds.has(s.userId));

  const counts = new Map();
  for (const cat of categories) {
    counts.set(cat.id, { categoryId: cat.id, name: cat.name, count: 0, totalLevel: 0 });
  }

  for (const sk of skills) {
    const entry = counts.get(sk.categoryId);
    if (entry) {
      entry.count += 1;
      entry.totalLevel += toNumericLevel(sk.level);
    }
  }

  return Array.from(counts.values())
    .map((e) => ({
      categoryId: e.categoryId,
      name: e.name,
      count: e.count,
      avgLevel: e.count ? Math.round(e.totalLevel / e.count) : 0,
    }))
    .sort((a, b) => b.count - a.count || b.avgLevel - a.avgLevel);
}

export function skillGapForUser(state, userId, roleKey) {
  const user = (state?.users || []).find((u) => u.id === userId);
  const targetRole = roleKey || user?.designation || Object.keys(state?.roleRequirements || {})[0];
  const requirements = state?.roleRequirements?.[targetRole] || [];
  const userSkills = (state?.skills || []).filter((s) => s.userId === userId);

  const items = requirements.map((req) => {
    const requiredLevel = toNumericLevel(req.requiredLevel);
    const found = userSkills.find((s) => s.name.toLowerCase() === req.skillName.toLowerCase());
    const currentLevel = found ? toNumericLevel(found.level) : 0;
    const gap = Math.max(0, requiredLevel - currentLevel);

    let status = 'Missing';
    if (currentLevel >= requiredLevel) status = 'Met';
    else if (currentLevel > 0) status = 'Insufficient';

    const matchPct = requiredLevel > 0 ? Math.min(100, Math.round((currentLevel / requiredLevel) * 100)) : 100;

    return {
      skillName: req.skillName,
      requiredLevel,
      requiredLabel: toLevelLabel(requiredLevel),
      currentLevel,
      currentLabel: currentLevel > 0 ? toLevelLabel(currentLevel) : 'None',
      status,
      gap,
      matchPct,
    };
  });

  const metCount = items.filter((i) => i.status === 'Met').length;
  const insufficientCount = items.filter((i) => i.status === 'Insufficient').length;
  const missingCount = items.filter((i) => i.status === 'Missing').length;
  const matchScore = items.length
    ? Math.round(items.reduce((sum, i) => sum + i.matchPct, 0) / items.length)
    : 100;

  return {
    roleKey: targetRole,
    matchScore,
    metCount,
    insufficientCount,
    missingCount,
    items,
  };
}
