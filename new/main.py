from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from methods import file_handler, get_data, assignee, date_update, milestones, time_estimate
from dotenv import load_dotenv
import os
import json
import time

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config['ALLOWED_EXTENSIONS'] = {'xlsx'}
app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB

# Global variables to manage state
last_processed_index = -1
processing_interrupted = False
cancel_flag = False  # ✅ Fast Cancel Flag

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

@app.route('/')
def index():
    return "✅ GitLab Automation API is running."

@app.route('/upload', methods=['POST'])
def upload_file():
    global last_processed_index
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400

    file = request.files['file']
    if file.filename == '' or not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Only .xlsx files are allowed.'}), 400

    temp_dir = 'temp_uploads'
    os.makedirs(temp_dir, exist_ok=True)
    temp_path = os.path.join(temp_dir, file.filename)
    file.save(temp_path)

    try:
        print("📤 Processing uploaded Excel file...")
        planned_tasks, carryforward_tasks, unplanned_tasks = file_handler.process_csv(temp_path)
        file_handler.cached_tasks = (planned_tasks, carryforward_tasks, unplanned_tasks)
        last_processed_index = -1
        print(f"✅ Cached {len(planned_tasks)} planned tasks in memory.")
        return '', 202

    except Exception as e:
        print(f"❌ Upload error: {str(e)}")
        return jsonify({'error': str(e)}), 500

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

@app.route('/stream-progress')
def stream_progress():
    global last_processed_index, processing_interrupted, cancel_flag
    start_param = request.args.get('start')
    end_param = request.args.get('end')

    start = int(start_param) if start_param is not None else 0
    end = int(end_param) if end_param is not None else -1  # -1 means process all

    processing_interrupted = False
    cancel_flag = False  # ✅ Reset on new stream

    def event_stream():
        global last_processed_index, processing_interrupted, cancel_flag
        try:
            if not hasattr(file_handler, 'cached_tasks') or file_handler.cached_tasks is None:
                raise ValueError("❌ No cached task data. Please upload a file first.")

            cached = file_handler.cached_tasks
            if not isinstance(cached, tuple) or len(cached) != 3:
                raise ValueError("❌ Cached task format invalid.")

            planned_tasks, _, _ = cached
            total_tasks = len(planned_tasks)
            actual_end = total_tasks if end == -1 else min(end, total_tasks)

            print(f"📡 Streaming tasks from {start} to {actual_end - 1}")

            for idx in range(start, actual_end):
                if processing_interrupted or cancel_flag:
                    print(f"🛑 Stopped at task index {idx}")
                    break

                row = planned_tasks.iloc[idx:idx+1]
                git_data_df = get_data.fetch_data_from_gitlab(row)

                assignee_logs, _ = assignee.update_assignee(row, git_data_df)
                due_date_logs = date_update.update_due_dates(row, git_data_df, [])
                milestone_logs = milestones.update_milestone_gitlab(row, git_data_df, [])
                time_logs = time_estimate.update_time(row, git_data_df)

                git_id = str(row.iloc[0].get('GIT ID', '')).strip()
                title = str(row.iloc[0].get('GIT Title', '')).strip()

                if not git_id:
                    print(f"⚠️ Skipped task index {idx}: Empty GIT ID")
                    continue

                print(f"🔄 Processing Task {idx} — {git_id}: {title}")

                structured_data = {
                    "type": "task_result",
                    "git_id": git_id,
                    "title": title,
                    "assignee_log": assignee_logs.get(git_id, "-"),
                    "due_date_log": due_date_logs.get(git_id, "-"),
                    "milestone_log": milestone_logs.get(git_id, "-"),
                    "time_estimate_log": time_logs.get(git_id, "-")
                }

                last_processed_index = idx
                yield f"data: {json.dumps(structured_data)}\n\n"
                time.sleep(0.5)

            yield f"data: {json.dumps({'type': 'complete', 'message': '__COMPLETE__'})}\n\n"

        except Exception as e:
            print(f"❌ Error in stream: {str(e)}")
            yield f"data: {json.dumps({'type': 'error', 'message': f'❌ {str(e)}'})}\n\n"
            yield f"data: {json.dumps({'type': 'complete', 'message': '__COMPLETE__'})}\n\n"

    return Response(event_stream(), mimetype='text/event-stream')

@app.route('/resume-index')
def resume_index():
    global last_processed_index
    return jsonify({'resume_from': last_processed_index + 1})

@app.route('/stop', methods=['POST'])
def stop_stream():
    global processing_interrupted, cancel_flag
    processing_interrupted = True
    cancel_flag = True  # ✅ Immediately cancels processing
    print("🚨 Cancel flag set.")
    return jsonify({'message': '🛑 Processing interrupted by user.'})

@app.route('/reset')
def reset():
    global last_processed_index, processing_interrupted, cancel_flag
    last_processed_index = -1
    processing_interrupted = False
    cancel_flag = False
    file_handler.cached_tasks = None
    print("🔄 Reset state.")
    return jsonify({"message": "🔁 Reset successful"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
