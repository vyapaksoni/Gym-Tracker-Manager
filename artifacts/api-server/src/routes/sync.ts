import { Router, type IRouter } from "express";
import { sql, inArray } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  membersTable,
  plansTable,
  challengesTable,
  attendanceTable,
  nutritionTable,
  gymConfigTable,
} from "@workspace/db";
import { SyncBody, SyncResponse } from "@workspace/api-zod";
import { apiKeyMiddleware } from "../middlewares/apiKey";

const router: IRouter = Router();

function nowIso() {
  return new Date().toISOString();
}

function toDate(val: string | null | undefined): Date {
  if (!val) return new Date();
  const d = new Date(val);
  return isNaN(d.getTime()) ? new Date() : d;
}

router.post("/sync", apiKeyMiddleware, async (req, res) => {
  const parsed = SyncBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.flatten() });
    return;
  }

  const { members, plans, challenges, attendance, nutritionLogs, adminPin } = parsed.data;
  const syncedAt = nowIso();

  // Extract optional deletion lists from raw body (beyond the typed schema)
  const rawDeletedMemberIds: string[] = Array.isArray((req.body as Record<string, unknown>)?.deletedMemberIds)
    ? ((req.body as Record<string, unknown>).deletedMemberIds as unknown[]).filter((id): id is string => typeof id === 'string')
    : [];

  try {
    // Delete members flagged for removal before upserting
    if (rawDeletedMemberIds.length > 0) {
      await db.delete(membersTable).where(inArray(membersTable.id, rawDeletedMemberIds));
    }

    // Upsert members (last-write-wins via updatedAt)
    if (members.length > 0) {
      for (const m of members) {
        const updatedAt = toDate(m.updatedAt ?? undefined);
        await db.insert(membersTable).values({
          id: m.id,
          fullName: m.fullName,
          phone: m.phone,
          email: m.email,
          age: m.age,
          gender: m.gender,
          height: m.height,
          weight: m.weight,
          membershipId: m.membershipId,
          joinDate: m.joinDate,
          emergencyContact: m.emergencyContact ?? "",
          medicalNotes: m.medicalNotes ?? "",
          planId: m.planId,
          subscriptionStart: m.subscriptionStart,
          subscriptionEnd: m.subscriptionEnd,
          status: m.status,
          goals: m.goals as unknown[],
          measurements: m.measurements as unknown[],
          updatedAt,
        }).onConflictDoUpdate({
          target: membersTable.id,
          set: {
            fullName: m.fullName,
            phone: m.phone,
            email: m.email,
            age: m.age,
            gender: m.gender,
            height: m.height,
            weight: m.weight,
            membershipId: m.membershipId,
            joinDate: m.joinDate,
            emergencyContact: m.emergencyContact ?? "",
            medicalNotes: m.medicalNotes ?? "",
            planId: m.planId,
            subscriptionStart: m.subscriptionStart,
            subscriptionEnd: m.subscriptionEnd,
            status: m.status,
            goals: m.goals as unknown[],
            measurements: m.measurements as unknown[],
            updatedAt,
          },
          setWhere: sql`${membersTable.updatedAt} <= ${updatedAt.toISOString()}`,
        });
      }
    }

    // Upsert plans
    if (plans.length > 0) {
      for (const p of plans) {
        const updatedAt = toDate(p.updatedAt ?? undefined);
        await db.insert(plansTable).values({
          id: p.id,
          name: p.name,
          duration: p.duration,
          price: p.price,
          benefits: p.benefits,
          updatedAt,
        }).onConflictDoUpdate({
          target: plansTable.id,
          set: {
            name: p.name,
            duration: p.duration,
            price: p.price,
            benefits: p.benefits,
            updatedAt,
          },
          setWhere: sql`${plansTable.updatedAt} <= ${updatedAt.toISOString()}`,
        });
      }
    }

    // Upsert challenges
    if (challenges.length > 0) {
      for (const c of challenges) {
        const updatedAt = toDate(c.updatedAt ?? undefined);
        await db.insert(challengesTable).values({
          id: c.id,
          name: c.name,
          description: c.description,
          type: c.type,
          target: c.target,
          unit: c.unit,
          reward: c.reward,
          startDate: c.startDate,
          endDate: c.endDate,
          participants: c.participants as unknown[],
          updatedAt,
        }).onConflictDoUpdate({
          target: challengesTable.id,
          set: {
            name: c.name,
            description: c.description,
            type: c.type,
            target: c.target,
            unit: c.unit,
            reward: c.reward,
            startDate: c.startDate,
            endDate: c.endDate,
            participants: c.participants as unknown[],
            updatedAt,
          },
          setWhere: sql`${challengesTable.updatedAt} <= ${updatedAt.toISOString()}`,
        });
      }
    }

    // Upsert attendance
    if (attendance.length > 0) {
      for (const a of attendance) {
        const updatedAt = toDate(a.updatedAt ?? undefined);
        await db.insert(attendanceTable).values({
          id: a.id,
          memberId: a.memberId,
          date: a.date,
          checkInTime: a.checkInTime,
          updatedAt,
        }).onConflictDoUpdate({
          target: attendanceTable.id,
          set: {
            memberId: a.memberId,
            date: a.date,
            checkInTime: a.checkInTime,
            updatedAt,
          },
          setWhere: sql`${attendanceTable.updatedAt} <= ${updatedAt.toISOString()}`,
        });
      }
    }

    // Upsert nutrition logs
    if (nutritionLogs.length > 0) {
      for (const n of nutritionLogs) {
        const updatedAt = toDate(n.updatedAt ?? undefined);
        await db.insert(nutritionTable).values({
          id: n.id,
          memberId: n.memberId,
          date: n.date,
          calories: n.calories,
          protein: n.protein,
          carbs: n.carbs,
          fats: n.fats,
          water: n.water,
          updatedAt,
        }).onConflictDoUpdate({
          target: nutritionTable.id,
          set: {
            memberId: n.memberId,
            date: n.date,
            calories: n.calories,
            protein: n.protein,
            carbs: n.carbs,
            fats: n.fats,
            water: n.water,
            updatedAt,
          },
          setWhere: sql`${nutritionTable.updatedAt} <= ${updatedAt.toISOString()}`,
        });
      }
    }

    // Store admin PIN in gym_config if provided
    if (adminPin) {
      await db.insert(gymConfigTable).values({
        key: "admin_pin",
        value: adminPin,
        updatedAt: new Date(),
      }).onConflictDoUpdate({
        target: gymConfigTable.key,
        set: { value: adminPin, updatedAt: new Date() },
      });
    }

    // Query back full authoritative state
    const [dbMembers, dbPlans, dbChallenges, dbAttendance, dbNutrition, dbConfig] =
      await Promise.all([
        db.select().from(membersTable),
        db.select().from(plansTable),
        db.select().from(challengesTable),
        db.select().from(attendanceTable),
        db.select().from(nutritionTable),
        db.select().from(gymConfigTable).where(sql`${gymConfigTable.key} = 'admin_pin'`),
      ]);

    const storedPin = dbConfig[0]?.value ?? null;

    const responseMembers = dbMembers.map(m => ({
      id: m.id,
      fullName: m.fullName,
      phone: m.phone,
      email: m.email,
      age: m.age,
      gender: m.gender,
      height: m.height,
      weight: m.weight,
      membershipId: m.membershipId,
      joinDate: m.joinDate,
      emergencyContact: m.emergencyContact,
      medicalNotes: m.medicalNotes,
      planId: m.planId,
      subscriptionStart: m.subscriptionStart,
      subscriptionEnd: m.subscriptionEnd,
      status: m.status,
      goals: m.goals as { id: string; type: string; targetValue: number; currentValue: number; unit: string; note?: string }[],
      measurements: m.measurements as { id: string; date: string; weight: number; chest?: number; waist?: number; arms?: number; thighs?: number; bodyFat?: number }[],
      updatedAt: m.updatedAt.toISOString(),
    }));

    const responsePlans = dbPlans.map(p => ({
      id: p.id,
      name: p.name,
      duration: p.duration,
      price: p.price,
      benefits: p.benefits,
      updatedAt: p.updatedAt.toISOString(),
    }));

    const responseChallenges = dbChallenges.map(c => ({
      id: c.id,
      name: c.name,
      description: c.description,
      type: c.type,
      target: c.target,
      unit: c.unit,
      reward: c.reward,
      startDate: c.startDate,
      endDate: c.endDate,
      participants: c.participants as { memberId: string; memberName: string; progress: number; joinedAt: string }[],
      updatedAt: c.updatedAt.toISOString(),
    }));

    const responseAttendance = dbAttendance.map(a => ({
      id: a.id,
      memberId: a.memberId,
      date: a.date,
      checkInTime: a.checkInTime,
      updatedAt: a.updatedAt.toISOString(),
    }));

    const responseNutrition = dbNutrition.map(n => ({
      id: n.id,
      memberId: n.memberId,
      date: n.date,
      calories: n.calories,
      protein: n.protein,
      carbs: n.carbs,
      fats: n.fats,
      water: n.water,
      updatedAt: n.updatedAt.toISOString(),
    }));

    const result = SyncResponse.parse({
      members: responseMembers,
      plans: responsePlans,
      challenges: responseChallenges,
      attendance: responseAttendance,
      nutritionLogs: responseNutrition,
      syncedAt,
      adminPin: storedPin,
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Sync error");
    res.status(500).json({ error: "Sync failed" });
  }
});

export default router;
