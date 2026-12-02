import os
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.system_service import SystemService
from app.services.user_service import UserService
from app.utils.decorators import admin_required
from app.repositories.log_repo import MigrationRepository

system_bp = Blueprint('system', __name__)


@system_bp.route('/health', methods=['GET'])
def health_check():
    """
    System Health Check Endpoint
    ---
    tags:
      - Monitoring
    """
    return jsonify({"status": "healthy", "service": "AdaCurve VMS Backend API"})


@system_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def dashboard_stats():
    """
    Dashboard Analytics Summary
    ---
    tags:
      - Dashboard
    """
    stats = SystemService.get_dashboard_stats()
    return jsonify({"status": "success", "data": stats})


@system_bp.route('/cloud-admin', methods=['POST'])
@jwt_required()
@admin_required()
def cloud_admin():
    data = request.get_json() or {}
    cmd = data.get('cmd')
    if not cmd:
        return jsonify({"status": "error", "message": "Missing cmd"}), 400

    ssh_password = os.environ.get('CLOUD_SSH_PASSWORD')
    ssh_host = os.environ.get('CLOUD_SSH_HOST', '104.251.214.177')
    ssh_user = os.environ.get('CLOUD_SSH_USER', 'root')
    if not ssh_password:
        return jsonify({"status": "error", "message": "CLOUD_SSH_PASSWORD is not configured"}), 503

    import paramiko
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect(ssh_host, port=22, username=ssh_user, password=ssh_password, timeout=10)
        stdin, stdout, stderr = client.exec_command(cmd)
        out = stdout.read().decode()
        err = stderr.read().decode()
        client.close()
        return jsonify({"status": "success", "stdout": out, "stderr": err})
    except Exception as e:
        return jsonify({"status": "error", "error": str(e)}), 500


@system_bp.route('/cloud-status', methods=['GET'])
def get_cloud_status():
    import urllib.request
    cloud_url = os.environ.get('CLOUD_SERVER_URL', 'http://104.251.214.177:8000/api/diagnostics')
    base_url = cloud_url.split('/api')[0]

    try:
        req = urllib.request.Request(f"{base_url}/api/diagnostics", headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=3.0) as response:
            if response.status == 200:
                return jsonify({"status": "success", "data": {"online": True}})
    except Exception:
        pass

    return jsonify({"status": "success", "data": {"online": False}})


@system_bp.route('/heartbeat', methods=['POST'])
def heartbeat():
    """
    Local Server Heartbeat
    ---
    tags:
      - Monitoring
    """
    data = request.get_json() or {}
    result = SystemService.process_heartbeat(data.get('server_id'))
    return jsonify({"status": "success", "data": result})


@system_bp.route('/camera-history', methods=['GET'])
@jwt_required()
def get_camera_history():
    history = MigrationRepository.find_all()
    user = UserService.get_user(get_jwt_identity())
    if user.get('role') != 'admin':
        assigned = set(map(str, user.get('assigned_sites', [])))
        history = [
            h for h in history
            if str(h.get('old_site')) in assigned or str(h.get('new_site')) in assigned
        ]

    for h in history:
        h['_id'] = str(h['_id'])
    return jsonify({"status": "success", "data": history})


@system_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    notifications = [
        {"id": "1", "type": "System", "message": "AdaCurve VMS Platform fully operational", "timestamp": "2026-06-18T10:00:00Z", "read": False}
    ]
    return jsonify({"status": "success", "data": notifications})


@system_bp.route('/search', methods=['GET'])
@jwt_required()
def global_search():
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({"status": "success", "data": []})

    from app.repositories.camera_repo import CameraRepository
    from app.repositories.site_repo import SiteRepository
    cameras = CameraRepository.find_all()
    sites = SiteRepository.find_all()

    user = UserService.get_user(get_jwt_identity())
    if user.get('role') != 'admin':
        assigned = set(map(str, user.get('assigned_sites', [])))
        cameras = [c for c in cameras if str(c.get('current_site') or c.get('site_id')) in assigned]
        sites = [s for s in sites if str(s.get('site_id')) in assigned]

    results = []
    q_lower = query.lower()
    for c in cameras:
        if q_lower in str(c.get('camera_code', '')).lower() or q_lower in str(c.get('location_name', '')).lower():
            results.append({"type": "camera", "title": f"Camera {c['camera_code']} - {c.get('location_name')}", "link": "/cameras"})
    for s in sites:
        if q_lower in str(s.get('site_name', '')).lower() or q_lower in str(s.get('site_id', '')).lower():
            results.append({"type": "site", "title": f"Site {s['site_id']} - {s.get('site_name')}", "link": "/sites"})

    return jsonify({"status": "success", "data": results})
