import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async processPayment(
    orderId: number,
    cardNumber: string,
    amount: number
  ): Promise<Payment> {

    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) throw new BadRequestException('Buyurtma topilmadi');

    const cleanedCardNumber = cardNumber.replace(/\s/g, '');

    if (!/^\d{16}$/.test(cleanedCardNumber)) {
      throw new BadRequestException('Karta raqami 16 ta raqamdan iborat bo\'lishi kerak');
    }

    if (amount <= 0) throw new BadRequestException('Summa noto\'g\'ri');

    const payment = this.paymentRepository.create({
      order,
      cardNumber: cleanedCardNumber,
      amount,
      status: 'success'
    });

    order.paymentStatus = 'paid';
    await this.orderRepository.save(order);

    return await this.paymentRepository.save(payment);
  }

  async getPaymentByOrderId(orderId: number): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { order: { id: orderId } },
      order: { createdAt: 'DESC' },
      relations: ['order']
    });

    if (!payment) throw new BadRequestException('To\'lov topilmadi');

    payment.cardNumber = `**** **** **** ${payment.cardNumber.slice(-4)}`;

    return payment;
  }

  async getAllPayments(): Promise<Payment[]> {
    const payments = await this.paymentRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['order']
    });

    return payments.map(payment => ({
      ...payment,
      cardNumber: `**** **** **** ${payment.cardNumber.slice(-4)}`
    }));
  }
}