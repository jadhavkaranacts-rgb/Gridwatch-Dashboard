import { AlertRepo } from './alert.repo';

export class AlertService {

  private repo: AlertRepo;

  constructor(repo: AlertRepo) {
    this.repo = repo;
  }

  async getAlerts(user: any, queryParams: any) {
    const { limit = 50, offset = 0 } = queryParams;
    return this.repo.getAlerts(user, limit, offset);
  }

  async updateStatus(alertId: number, newStatus: string, user: any) {

    const validTransitions: any = {
      open: ['acknowledged', 'resolved'],
      acknowledged: ['resolved']
    };

    const alertRes = await this.repo.getAlertById(alertId);
    const alert = alertRes.rows[0];

    if (!alert) {
      throw new Error('Alert not found');
    }

    const currentStatus = alert.status;

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new Error(`Invalid status transition: ${currentStatus} → ${newStatus}`);
    }

    // update alert
    const updated = await this.repo.updateAlertStatus(alertId, newStatus);

    // audit log
    await this.repo.insertAuditLog({
      alert_id: alertId,
      old_status: currentStatus,
      new_status: newStatus,
      changed_by: user.id
    });

    return updated;
  }
}