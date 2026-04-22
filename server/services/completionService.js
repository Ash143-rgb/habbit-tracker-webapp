import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function toggleCompletion(userId, { habitId, date, note }) {
  // Verify ownership
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });
  if (!habit) {
    throw Object.assign(new Error('Habit not found'), { status: 404 });
  }

  // Check if completion exists
  const existing = await prisma.completion.findUnique({
    where: { habitId_date: { habitId, date } },
  });

  if (existing) {
    // Remove completion (toggle off)
    await prisma.completion.delete({ where: { id: existing.id } });
    return { action: 'removed', date, habitId };
  } else {
    // Create completion (toggle on)
    const completion = await prisma.completion.create({
      data: { habitId, date, note: note || null },
    });
    return { action: 'created', completion };
  }
}

export async function getCompletions(userId, { month, habitId }) {
  const where = {};

  if (habitId) {
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId },
    });
    if (!habit) {
      throw Object.assign(new Error('Habit not found'), { status: 404 });
    }
    where.habitId = habitId;
  } else {
    // Get all completions for user's habits
    const habits = await prisma.habit.findMany({
      where: { userId },
      select: { id: true },
    });
    where.habitId = { in: habits.map((h) => h.id) };
  }

  if (month) {
    const [year, m] = month.split('-');
    const lastDay = new Date(parseInt(year), parseInt(m), 0).getDate();
    where.date = {
      gte: `${month}-01`,
      lte: `${month}-${String(lastDay).padStart(2, '0')}`,
    };
  }

  const completions = await prisma.completion.findMany({
    where,
    orderBy: { date: 'asc' },
  });

  return completions;
}

export async function removeCompletion(userId, { habitId, date }) {
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
  });
  if (!habit) {
    throw Object.assign(new Error('Habit not found'), { status: 404 });
  }

  const existing = await prisma.completion.findUnique({
    where: { habitId_date: { habitId, date } },
  });

  if (!existing) {
    throw Object.assign(new Error('Completion not found'), { status: 404 });
  }

  await prisma.completion.delete({ where: { id: existing.id } });
  return { message: 'Completion removed' };
}
