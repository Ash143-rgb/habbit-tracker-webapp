import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function getHabits(userId, { archived = false, category } = {}) {
  const where = { userId, isArchived: archived === 'true' || archived === true };
  if (category) where.category = category;

  const habits = await prisma.habit.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      completions: {
        where: {
          date: {
            gte: getMonthStart(),
            lte: getMonthEnd(),
          },
        },
      },
    },
  });

  return habits.map((h) => ({
    ...h,
    customDays: JSON.parse(h.customDays),
    completionsThisMonth: h.completions.length,
    completions: undefined,
  }));
}

export async function getHabitById(habitId, userId) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });
  if (!habit) {
    throw Object.assign(new Error('Habit not found'), { status: 404 });
  }
  return { ...habit, customDays: JSON.parse(habit.customDays) };
}

export async function createHabit(userId, data) {
  const habit = await prisma.habit.create({
    data: {
      userId,
      name: data.name,
      description: data.description || null,
      icon: data.icon || 'circle',
      color: data.color || '#8b5cf6',
      category: data.category || 'general',
      frequency: data.frequency || 'DAILY',
      customDays: JSON.stringify(data.customDays || []),
      targetCount: data.targetCount || 1,
    },
  });
  return { ...habit, customDays: JSON.parse(habit.customDays) };
}

export async function updateHabit(habitId, userId, data) {
  await getHabitById(habitId, userId);

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.icon !== undefined) updateData.icon = data.icon;
  if (data.color !== undefined) updateData.color = data.color;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.frequency !== undefined) updateData.frequency = data.frequency;
  if (data.customDays !== undefined) updateData.customDays = JSON.stringify(data.customDays);
  if (data.targetCount !== undefined) updateData.targetCount = data.targetCount;

  const habit = await prisma.habit.update({
    where: { id: habitId },
    data: updateData,
  });
  return { ...habit, customDays: JSON.parse(habit.customDays) };
}

export async function deleteHabit(habitId, userId) {
  await getHabitById(habitId, userId);
  await prisma.habit.delete({ where: { id: habitId } });
  return { message: 'Habit deleted successfully' };
}

export async function archiveHabit(habitId, userId) {
  const habit = await getHabitById(habitId, userId);
  const updated = await prisma.habit.update({
    where: { id: habitId },
    data: {
      isArchived: !habit.isArchived,
      archivedAt: habit.isArchived ? null : new Date(),
    },
  });
  return { ...updated, customDays: JSON.parse(updated.customDays) };
}

function getMonthStart() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
}

function getMonthEnd() {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
}
