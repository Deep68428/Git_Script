import os
import requests
import time
import pandas as pd

ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN") 
GITLAB_URL = os.getenv("GITLAB_URL")
headers = {'PRIVATE-TOKEN': ACCESS_TOKEN}

def update_time(planned_tasks, df, log_collector=None):
    """
    Updates time estimate on GitLab issues and returns logs per issue (by Git ID).
    Optionally appends logs to a shared log_collector list.
    """
    git_ids = planned_tasks['GIT ID']
    dev_times = planned_tasks['Dev Time in Hrs']
    qa_times = planned_tasks['QA Time in Hrs']

    logs = {}  # {git_id (str): log_message}

    for idx, row in df.iterrows():
        try:
            project_id = row['project_id']
            issue_id = git_ids.iloc[idx]
            dev_time = dev_times.iloc[idx]
            qa_time = qa_times.iloc[idx]
            current_estimate_secs = row.get('time_estimate', 0)

            dev_hours = float(dev_time) if pd.notna(dev_time) and str(dev_time).strip() != '' else 0
            qa_hours = float(qa_time) if pd.notna(qa_time) and str(qa_time).strip() != '' else 0
            existing_hours = float(current_estimate_secs) / 3600 if pd.notna(current_estimate_secs) else 0

            total_hours = int(existing_hours + dev_hours + qa_hours)

            issue_id_str = str(issue_id)

            if project_id and issue_id and total_hours:
                url = f"{GITLAB_URL}/projects/{project_id}/issues/{issue_id}/time_estimate?duration={total_hours}h"

                log = (f"🕒 Updating issue #{issue_id} — {existing_hours:.1f}h (existing) "
                       f"+ {dev_hours}h (dev) + {qa_hours}h (qa) = {total_hours}h")

                # Uncomment this block for real API call
                response = requests.post(url, headers=headers)
                if response.status_code == 200:
                    log += " ✅ Time estimate updated"
                else:
                    log += f" ❌ Failed — {response.status_code}: {response.text}"

                logs[issue_id_str] = log
            else:
                logs[issue_id_str] = f"❌ Skipped issue #{issue_id} — Invalid project/issue/time"

            if log_collector is not None:
                log_collector.append(f"{issue_id_str} {logs[issue_id_str]}")

            time.sleep(0.5)

        except Exception as e:
            error_log = f"❌ Error processing issue #{issue_id}: {e}"
            logs[str(issue_id)] = error_log
            if log_collector is not None:
                log_collector.append(f"{issue_id_str} {error_log}")

    return logs
