"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PaymentMethod, PaymentStatus, SaleType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createAction, logAudit, requireUser } from "@/lib/action";
import { generateDocNo } from "@/lib/utils";

const saleItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().min(0),
});

const createSaleSchema = z.object({
  saleType: z.nativeEnum(SaleType),
  customerId: z.string().optional().nullable(),
  paidAmount: z.number().min(0),
  paymentMethod: z.nativeEnum(PaymentMethod).default("CASH"),
  note: z.string().optional().nullable(),
  items: z.array(saleItemSchema).min(1),
});

export const createSale = createAction(createSaleSchema, async (input) => {
  const user = await requireUser();

  const totalAmount = input.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const paidAmount = Math.min(totalAmount, Math.max(0, input.paidAmount));
  const debtAmount = Math.max(0, totalAmount - paidAmount);

  if (debtAmount > 0 && !input.customerId) {
    throw new Error("ກະລຸນາເລືອກລູກຄ້າສຳລັບລາຍການຕິດໜີ້");
  }

  const paymentStatus: PaymentStatus =
    debtAmount === 0 ? "PAID" : paidAmount > 0 ? "PARTIAL" : "CREDIT";

  const sale = await prisma.$transaction(async (tx) => {
    // Check stock availability
    for (const item of input.items) {
      const prod = await tx.product.findUnique({ where: { id: item.productId } });
      if (!prod) throw new Error("ບໍ່ພົບສິນຄ້າທີ່ເລືອກ");
      if (prod.stock < item.quantity) {
        throw new Error(`ສິນຄ້າ "${prod.name}" ມີຄົງເຫຼືອພຽງ ${prod.stock} ${prod.unit}`);
      }
    }

    const saleCount = await tx.sale.count();
    const invoiceNo = generateDocNo("INV", saleCount + 1);

    const created = await tx.sale.create({
      data: {
        invoiceNo,
        saleType: input.saleType,
        paymentStatus,
        customerId: input.customerId || null,
        employeeId: user.employeeId || null,
        totalAmount,
        paidAmount,
        debtAmount,
        note: input.note?.trim() || null,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.quantity * item.unitPrice,
          })),
        },
      },
    });

    // Deduct stock automatically
    for (const item of input.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Create initial payment record if paidAmount > 0
    if (paidAmount > 0) {
      const payCount = await tx.payment.count();
      await tx.payment.create({
        data: {
          receiptNo: generateDocNo("PAY", payCount + 1),
          saleId: created.id,
          customerId: input.customerId || null,
          employeeId: user.employeeId || null,
          amount: paidAmount,
          method: input.paymentMethod,
          note: debtAmount === 0 ? `ຊຳລະຄົບຕາມບິນ ${invoiceNo}` : `ຊຳລະບາງສ່ວນຕາມບິນ ${invoiceNo}`,
        },
      });
    }

    await logAudit(
      {
        userId: user.id,
        action: "CREATE",
        entity: "Sale",
        entityId: created.id,
        details: { invoiceNo, totalAmount, paidAmount, debtAmount, paymentStatus },
      },
      tx
    );

    return created;
  });

  revalidatePath("/sales");
  revalidatePath("/products");
  revalidatePath("/payments");
  revalidatePath("/");
  return { id: sale.id, invoiceNo: sale.invoiceNo };
});
