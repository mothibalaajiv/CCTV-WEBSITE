from app.repositories.user_repo import UserRepository
from app.repositories.site_repo import SiteRepository
from app.repositories.camera_repo import CameraRepository
from app.repositories.server_repo import LocalServerRepository
from app.repositories.log_repo import MigrationRepository
from app.utils.telemetry import fetch_cloud_diagnostics, parse_timestamp, is_telemetry_fresh
from datetime import datetime, timezone


class SystemService:
    @classmethod
    def _count_live_active_streams(cls):
        """
        Count streams currently pushing live to the cloud hub from edge servers
        that reported fresh telemetry within the last 5 minutes.
        """
        try:
            cloud_data = fetch_cloud_diagnostics()
        except Exception:
            cloud_data = []

        if not cloud_data:
            return 0

        now_utc = datetime.now(timezone.utc)
        all_ts = [parse_timestamp(d.get('timestamp')) for d in cloud_data]
        max_cloud_ts = max(all_ts) if all_ts else None

        active_count = 0
        for diag in cloud_data:
            d_time = parse_timestamp(diag.get('timestamp'))
            if not is_telemetry_fresh(d_time, now_utc, max_cloud_ts, window_seconds=300):
                continue

            cams = diag.get('cameras')
            if isinstance(cams, list) and cams:
                active_count += sum(
                    1
                    for c in cams
                    if str(c.get('cloud_push_status', '')).lower() == 'active'
                )
            else:
                active_count += int(diag.get('active_cloud_streams_count') or 0)

        return active_count

    @classmethod
    def get_dashboard_stats(cls):
        recent_migrations = MigrationRepository.find_all()
        recent_migrations.sort(
            key=lambda x: x.get('moved_at', datetime.min.replace(tzinfo=timezone.utc)),
            reverse=True,
        )
        recent_migrations = recent_migrations[:5]

        for rm in recent_migrations:
            rm['_id'] = str(rm['_id'])

        return {
            "total_users": len(UserRepository.find_all()),
            "total_sites": len(SiteRepository.find_all()),
            "total_cameras": len(CameraRepository.find_all()),
            "active_streams": cls._count_live_active_streams(),
            "total_servers": len(LocalServerRepository.find_all()),
            "recent_movements": recent_migrations,
        }

    @classmethod
    def process_heartbeat(cls, server_id):
        server = LocalServerRepository.find_by_server_id(server_id)
        if server:
            LocalServerRepository.update(
                server['_id'], {"last_seen": datetime.now(timezone.utc), "status": "online"}
            )
            return {"status": "updated"}
        else:
            new_server = LocalServerRepository.create({
                "server_id": server_id,
                "status": "online",
                "last_seen": datetime.now(timezone.utc),
            })
            return {"status": "created", "id": str(new_server['_id'])}
