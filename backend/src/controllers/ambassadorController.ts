import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const POINTS_PER_REFERRAL = 10;
export const MERCHANDISE_ELIGIBLE_POINTS = 30;

// Helper to generate a clean unique referral code from college name
const generateReferralCode = async (college: string): Promise<string> => {
  const cleaned = college
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 4)
    .padEnd(3, "X");

  for (let attempt = 0; attempt < 10; attempt++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SAH27-${cleaned}-${suffix}`;
    const existing = await prisma.campusAmbassador.findUnique({
      where: { referralCode: candidate },
    });
    if (!existing) return candidate;
  }

  return `SAH27-${Date.now().toString().slice(-6)}`;
};

// Public: Validate a referral code
export const validateReferralCode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const code = (req.params.code || "").trim().toUpperCase();
    if (!code) {
      res.status(400).json({ valid: false, error: "Referral code is required" });
      return;
    }

    const ambassador = await prisma.campusAmbassador.findUnique({
      where: { referralCode: code },
      select: {
        id: true,
        name: true,
        college: true,
        referralCode: true,
        isActive: true,
      },
    });

    if (!ambassador || !ambassador.isActive) {
      res.status(404).json({
        valid: false,
        error: "Invalid or inactive campus ambassador referral code",
      });
      return;
    }

    res.json({
      valid: true,
      ambassador: {
        id: ambassador.id,
        name: ambassador.name,
        college: ambassador.college,
        referralCode: ambassador.referralCode,
      },
    });
  } catch (error) {
    console.error("Validate referral code error:", error);
    res.status(500).json({ valid: false, error: "Failed to validate referral code" });
  }
};

// Authenticated user: Get own campus ambassador profile (if appointed)
export const getMyAmbassadorProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = (req as any).userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const ambassador = await prisma.campusAmbassador.findFirst({
      where: {
        OR: [{ userId: user.id }, { email: user.email }],
      },
      include: {
        registrations: {
          where: { isActive: true },
          select: {
            id: true,
            paymentStatus: true,
            registrantName: true,
            createdAt: true,
            event: {
              select: {
                title: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!ambassador) {
      res.json({ isAmbassador: false, ambassador: null });
      return;
    }

    const totalReferrals = ambassador.registrations.length;
    const verifiedReferrals = ambassador.registrations.filter(
      (r) => r.paymentStatus === "VERIFIED"
    ).length;

    res.json({
      isAmbassador: true,
      ambassador: {
        ...ambassador,
        totalReferrals,
        verifiedReferrals,
        pointsPerReferral: POINTS_PER_REFERRAL,
      },
    });
  } catch (error) {
    console.error("Get my ambassador profile error:", error);
    res.status(500).json({ error: "Failed to fetch ambassador profile" });
  }
};

// Admin: Get all campus ambassadors with referral stats
export const getAllAmbassadors = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const ambassadors = await prisma.campusAmbassador.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        registrations: {
          where: { isActive: true },
          select: {
            id: true,
            paymentStatus: true,
            registrantName: true,
            registrantEmail: true,
            college: true,
            createdAt: true,
            event: {
              select: {
                title: true,
              },
            },
          },
        },
      },
      orderBy: [{ points: "desc" }, { createdAt: "desc" }],
    });

    const formatted = ambassadors.map((amb) => {
      const totalReferrals = amb.registrations.length;
      const verifiedReferrals = amb.registrations.filter(
        (r) => r.paymentStatus === "VERIFIED"
      ).length;
      return {
        ...amb,
        totalReferrals,
        verifiedReferrals,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error("Get all ambassadors error:", error);
    res.status(500).json({ error: "Failed to fetch campus ambassadors" });
  }
};

// Admin: Get colleges from registrations + registrants for easy ambassador selection
export const getCollegesSummary = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const registrations = await prisma.registration.findMany({
      where: {
        isActive: true,
        college: { not: null },
      },
      select: {
        college: true,
        state: true,
        registrantName: true,
        registrantEmail: true,
        registrantMobile: true,
        userId: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            mobileNumber: true,
          },
        },
      },
    });

    const ambassadors = await prisma.campusAmbassador.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        college: true,
        referralCode: true,
        points: true,
        isActive: true,
      },
    });

    const collegeMap = new Map<
      string,
      {
        college: string;
        registrationCount: number;
        ambassadors: typeof ambassadors;
        candidates: Array<{
          userId: string;
          name: string;
          email: string;
          mobileNumber: string;
        }>;
      }
    >();

    for (const reg of registrations) {
      const rawCollege = (reg.college || "").trim();
      if (!rawCollege) continue;
      const key = rawCollege.toLowerCase();

      if (!collegeMap.has(key)) {
        collegeMap.set(key, {
          college: rawCollege,
          registrationCount: 0,
          ambassadors: [],
          candidates: [],
        });
      }

      const entry = collegeMap.get(key)!;
      entry.registrationCount += 1;

      const candidateEmail = reg.registrantEmail || reg.user.email;
      if (!entry.candidates.some((c) => c.email === candidateEmail)) {
        entry.candidates.push({
          userId: reg.user.id,
          name: reg.registrantName || reg.user.name,
          email: candidateEmail,
          mobileNumber: reg.registrantMobile || reg.user.mobileNumber,
        });
      }
    }

    // Attach ambassadors to their colleges (or create entry if college has no registrations yet)
    for (const amb of ambassadors) {
      const key = amb.college.trim().toLowerCase();
      if (!collegeMap.has(key)) {
        collegeMap.set(key, {
          college: amb.college.trim(),
          registrationCount: 0,
          ambassadors: [],
          candidates: [],
        });
      }
      collegeMap.get(key)!.ambassadors.push(amb);
    }

    const result = Array.from(collegeMap.values()).sort(
      (a, b) => b.registrationCount - a.registrationCount
    );

    res.json(result);
  } catch (error) {
    console.error("Get colleges summary error:", error);
    res.status(500).json({ error: "Failed to fetch colleges summary" });
  }
};

// Admin: Promote an existing registered user to Campus Ambassador
export const createOrPromoteAmbassador = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId, email, college, referralCode } = req.body;

    if (!college || !college.trim()) {
      res.status(400).json({ error: "College name is required" });
      return;
    }

    const normalizedEmail = (email || "").trim().toLowerCase();

    if (!userId && !normalizedEmail) {
      res.status(400).json({
        error: "Please select a registered user or provide a registered email.",
      });
      return;
    }

    // Must match an existing registered User in the database
    const registeredUser = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findFirst({
          where: { email: { equals: normalizedEmail, mode: "insensitive" } },
        });

    if (!registeredUser) {
      res.status(400).json({
        error:
          "Only registered users can be appointed as Campus Ambassadors. No account found for this user/email.",
      });
      return;
    }

    const resolvedUserId = registeredUser.id;
    const resolvedName = registeredUser.name;
    const resolvedEmail = registeredUser.email.toLowerCase();
    const resolvedMobile = registeredUser.mobileNumber;

    const existingAmb = await prisma.campusAmbassador.findFirst({
      where: {
        OR: [
          { email: resolvedEmail },
          ...(resolvedUserId ? [{ userId: resolvedUserId }] : []),
        ],
      },
    });

    if (existingAmb) {
      res.status(400).json({
        error: "This student is already registered as a Campus Ambassador",
      });
      return;
    }

    let finalCode = (referralCode || "").trim().toUpperCase();
    if (finalCode) {
      const codeExists = await prisma.campusAmbassador.findUnique({
        where: { referralCode: finalCode },
      });
      if (codeExists) {
        res.status(400).json({ error: "Referral code already in use" });
        return;
      }
    } else {
      finalCode = await generateReferralCode(college);
    }

    const ambassador = await prisma.campusAmbassador.create({
      data: {
        userId: resolvedUserId,
        name: resolvedName,
        email: resolvedEmail,
        mobileNumber: resolvedMobile,
        college: college.trim(),
        referralCode: finalCode,
      },
    });

    res.status(201).json(ambassador);
  } catch (error) {
    console.error("Create campus ambassador error:", error);
    res.status(500).json({ error: "Failed to create campus ambassador" });
  }
};

// Admin: Update ambassador status, merchandise status/notes, or points
export const updateAmbassador = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive, merchandiseStatus, merchandiseNotes, college, points } =
      req.body;

    const existing = await prisma.campusAmbassador.findUnique({
      where: { id },
    });

    if (!existing) {
      res.status(404).json({ error: "Campus ambassador not found" });
      return;
    }

    const validMerchStatuses = [
      "PENDING",
      "ELIGIBLE",
      "DISPATCHED",
      "DELIVERED",
    ];
    if (
      merchandiseStatus !== undefined &&
      !validMerchStatuses.includes(merchandiseStatus)
    ) {
      res.status(400).json({ error: "Invalid merchandise status" });
      return;
    }

    const updated = await prisma.campusAmbassador.update({
      where: { id },
      data: {
        ...(typeof isActive === "boolean" ? { isActive } : {}),
        ...(merchandiseStatus !== undefined ? { merchandiseStatus } : {}),
        ...(merchandiseNotes !== undefined ? { merchandiseNotes } : {}),
        ...(college !== undefined && college.trim()
          ? { college: college.trim() }
          : {}),
        ...(typeof points === "number" && points >= 0 ? { points } : {}),
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Update campus ambassador error:", error);
    res.status(500).json({ error: "Failed to update campus ambassador" });
  }
};

// Admin: Delete campus ambassador
export const deleteAmbassador = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const existing = await prisma.campusAmbassador.findUnique({
      where: { id },
    });

    if (!existing) {
      res.status(404).json({ error: "Campus ambassador not found" });
      return;
    }

    await prisma.campusAmbassador.delete({ where: { id } });
    res.json({ message: "Campus ambassador removed successfully" });
  } catch (error) {
    console.error("Delete campus ambassador error:", error);
    res.status(500).json({ error: "Failed to delete campus ambassador" });
  }
};
