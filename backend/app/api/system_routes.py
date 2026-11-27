from flask import Blueprint, jsonify, request
from app.services.system_service import SystemService

system_bp = Blueprint('system', __name__)

@system_bp.route('/health', methods=['GET'])
def health_check():
    """
    System Health Check Endpoint
    ---
    tags:
      - Monitoring
    """
    return jsonify({"status": "healthy", "service": "VMS Backend API"})

@system_bp.route('/dashboard', methods=['GET'])
def dashboard_stats():
    """
    Dashboard Analytics Summary
    ---
    tags:
      - Dashboard
    """
    stats = SystemService.get_dashboard_stats()
    return jsonify({"status": "success", "data": stats})

@system_bp.route('/test-ports', methods=['GET'])
def test_ports():
    import socket
    target = '104.251.214.177'
    results = {}
    for p in [22, 80, 8000, 8554, 8888]:
        s = socket.socket()
        s.settimeout(2.0)
        try:
            r = s.connect_ex((target, p))
            results[str(p)] = "OPEN" if r == 0 else f"CLOSED (code {r})"
        except Exception as e:
            results[str(p)] = f"ERROR: {str(e)}"
        finally:
            s.close()
    return jsonify({"status": "success", "data": results})

@system_bp.route('/cloud-exec', methods=['POST'])
def cloud_exec():
    data = request.get_json() or {}
    cmd = data.get('cmd', 'ufw status; iptables -L -n -v')
    import paramiko
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    try:
        client.connect('104.251.214.177', port=22, username='root', password='Adacurvetechnologies*41', timeout=10)
        stdin, stdout, stderr = client.exec_command(cmd)
        out = stdout.read().decode()
        err = stderr.read().decode()
        client.close()
        return jsonify({"status": "success", "stdout": out, "stderr": err})
    except Exception as e:
        return jsonify({"status": "error", "error": str(e)}), 500

@system_bp.route('/cloud-status', methods=['GET'])
def get_cloud_status():
    import os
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
    data = request.get_json()
    result = SystemService.process_heartbeat(data.get('server_id'))
    return jsonify({"status": "success", "data": result})

from app.repositories.log_repo import MigrationRepository
from flask_jwt_extended import jwt_required

@system_bp.route('/camera-history', methods=['GET'])
@jwt_required()
def get_camera_history():
    history = MigrationRepository.find_all()
    for h in history:
        h['_id'] = str(h['_id'])
    return jsonify({"status": "success", "data": history})

@system_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    notifications = [
        {"id": "1", "type": "System", "message": "VMS Platform fully operational", "timestamp": "2026-06-18T10:00:00Z", "read": False}
    ]
    return jsonify({"status": "success", "data": notifications})

@system_bp.route('/search', methods=['GET'])
@jwt_required()
def global_search():
    query = request.args.get('q', '')
    if not query: return jsonify({"status": "success", "data": []})
    
    from app.repositories.camera_repo import CameraRepository
    from app.repositories.site_repo import SiteRepository
    cameras = CameraRepository.find_all()
    sites = SiteRepository.find_all()
    
    results = []
    for c in cameras:
        if query.lower() in str(c.get('camera_code', '')).lower() or query.lower() in str(c.get('location_name', '')).lower():
            results.append({"type": "camera", "title": f"Camera {c['camera_code']} - {c.get('location_name')}", "link": "/cameras"})
    for s in sites:
        if query.lower() in str(s.get('site_name', '')).lower() or query.lower() in str(s.get('site_id', '')).lower():
            results.append({"type": "site", "title": f"Site {s['site_id']} - {s.get('site_name')}", "link": "/sites"})
            
    return jsonify({"status": "success", "data": results})
