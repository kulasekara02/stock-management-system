import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { PaginationDto, paginate } from '../../common/utils/pagination.util';
import { NotificationType } from '@stock-management/shared';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async findByUserId(userId: string, paginationDto: PaginationDto) {
    const { skip, take } = paginationDto;
    const [items, totalItems] = await this.notificationRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
    return paginate(items, totalItems, paginationDto.page || 1, take);
  }

  async getUnreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.notificationRepository.count({ where: { userId, isRead: false } });
    return { count };
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id, userId } });
    if (!notification) throw new NotFoundException('Notification not found');
    notification.isRead = true;
    notification.readAt = new Date();
    return this.notificationRepository.save(notification);
  }

  async markAllAsRead(userId: string): Promise<{ message: string }> {
    await this.notificationRepository.update({ userId, isRead: false }, { isRead: true, readAt: new Date() });
    return { message: 'All notifications marked as read' };
  }

  async remove(id: string, userId: string): Promise<void> {
    const notification = await this.notificationRepository.findOne({ where: { id, userId } });
    if (!notification) throw new NotFoundException('Notification not found');
    await this.notificationRepository.delete(id);
  }

  async create(userId: string, type: NotificationType, title: string, message: string, data?: Record<string, unknown>): Promise<Notification> {
    const notification = this.notificationRepository.create({ userId, type, title, message, data, isRead: false });
    return this.notificationRepository.save(notification);
  }
}
