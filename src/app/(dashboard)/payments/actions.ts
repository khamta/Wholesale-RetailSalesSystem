"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PaymentMethod, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireUser } from "@/lib/action";
import { toNumber } from "@/lib/format";
import { generateDocNo } from "@/lib/utils";

const receivePaymentSchema = z.object({
  saleId: z.string().min(1),
  amount: z.number().positive(),
  method: z.nativeEnum(PaymentMethod),
  note: z.string().optional().nullable(),
});

export const receivePayment = createAction(receivePaymentSchema, async (input) => {
  const user = await requireUser();

  const payment = await prisma.$transaction(async (tx) => {
    const sale = await tx.sale.findUnique({ where: { id: input.saleId } });
    if (!sale) throw new Error("ບໍ່ພົບໃບບິນຂາຍ");

    const currentDebt = toNumber(sale.debtAmount);
    if (currentDebt <= 0) throw new Error("ໃບບິນນີ້ຊຳລະຄົບແລ້ວ");

    const payAmount = Math.min(currentDebt, input.amount);
    const nextPaid = toNumber(sale.paidAmount) + payAmount;
    const nextDebt = Math.max(0, toNumber(sale.totalAmount) - nextPaid);
    const nextStatus: PaymentStatus = nextDebt === 0 ? "PAID" : "PARTIAL";

    const payCount = await tx.payment.count();
    const receiptNo = generateDocNo("PAY", payCount + 1);

    const created = await tx.payment.create({
      data: {
        receiptNo,
        saleId: sale.id,
        customerId: sale.customerId,
        employeeId: user.employeeId || null,
        amount: payAmount,
        method: input.method,
        note: input.note?.trim() || null,
      },
    });

    await tx.sale.update({
      where: { id: sale.id },
      data: {
        paidAmount: nextPaid,
        debtAmount: nextDebt,
        paymentStatus: nextStatus,
      },
    });

    await logAudit(
      {
        userId: user.id,
        action: "PAYMENT",
        entity: "Payment",
        entityId: created.id,
        details: { receiptNo, saleId: sale.id, payAmount, nextDebt, nextStatus },
      },
      tx
    );

    return created;
  });

  revalidatePath("/payments");
  revalidatePath("/sales");
  revalidatePath("/");
  return { id: payment.id, receiptNo: payment.receiptNo };
});
