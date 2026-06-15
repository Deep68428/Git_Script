import os
import requests
import time
import pandas as pd
from datetime import datetime, date

ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN")
GITLAB_URL = os.getenv("GITLAB_URL")
headers = {'Private-Token': ACCESS_TOKEN}

def update_due_date(issue_id, due_date, project_id):
    """
    Update the due date of a GitLab issue.
    Returns a log string indicating the result.
    """
    if all([project_id, issue_id, due_date]) and all([project_id != 0, issue_id != 0]):
        # Format date
        if isinstance(due_date, datetime):
            due_date = due_date.date().isoformat()
        elif isinstance(due_date, date):
            due_date = due_date.isoformat()
        else:
            due_date = str(due_date)

        url = f"{GITLAB_URL}/projects/{project_id}/issues/{issue_id}"
        data = {"due_date": due_date}

        # Uncomment for live API call
        response = requests.put(url, headers=headers, json=data)
        if response.status_code == 200:
            return f"✅ Due date updated to {due_date}"
        else:
            return f"❌ Failed to s.pupdate due date — {response.status_code}: {response.text}"
        print(f"success — issue #{issue_id} → due date: {due_date}")
        return f"📅 Due date set to {due_date} (simulated)"
    
    else:
        return "❌ Skipped — Invalid issue/project ID or due date"

def update_due_dates(planned_tasks, df, log_collector=None):
    """
    Processes due date updates from DataFrame and returns per-issue logs.
    """
    issue_ids = planned_tasks['GIT ID']
    rfr_dates = planned_tasks['Planned RFR Date']
    dev_dates = planned_tasks['Development End Date']

    logs = {}  # {git_id (str): message}

    for idx, row in df.iterrows():
        try:
            project_id = row['project_id']
            issue_id = issue_ids.iloc[idx]
            rfr_date = rfr_dates.iloc[idx]
            dev_date = dev_dates.iloc[idx]
            issue_id_str = str(issue_id)

            if pd.notna(rfr_date) and rfr_date != 0:
                log = update_due_date(issue_id, rfr_date, project_id)
            elif pd.notna(dev_date) and dev_date != 0:
                log = update_due_date(issue_id, dev_date, project_id)
            else:
                log = f"❌ Skipped — No valid RFR or Dev date found for issue #{issue_id}"

            logs[issue_id_str] = log

            if log_collector is not None:
                log_collector.append(f"{issue_id_str} {log}")

            time.sleep(0.5)

        except Exception as e:
            error_log = f"❌ Error processing issue #{issue_id}: {e}"
            logs[str(issue_id)] = error_log
            if log_collector is not None:
                log_collector.append(f"{issue_id_str} {error_log}")

    return logs
