import os
import requests
import time
import pandas as pd

ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN")
GITLAB_URL = os.getenv("GITLAB_URL")
headers = {'PRIVATE-TOKEN': ACCESS_TOKEN}

def update_milestone(project_id, issue_id, milestone_id):
    if all([project_id, issue_id, milestone_id]):
        url = f"{GITLAB_URL}/projects/{project_id}/issues/{issue_id}"
        data = {"milestone_id": milestone_id}

        # Uncomment for real GitLab call
        response = requests.put(url, headers=headers, data=data)
        if response.status_code == 200:
            return f"✅ Milestone updated for issue #{issue_id}"
        else:
            return f"❌ Failed to update milestone for issue #{issue_id} — {response.status_code}: {response.text}"

        return f"✅ Milestone set for issue #{issue_id} (simulated)"
    else:
        return f"❌ Skipped issue #{issue_id} — Missing project/milestone ID"

def update_milestone_gitlab(planned_tasks, df, log_collector=None):
    """
    Updates milestone for each issue and returns logs mapped by Git ID.
    Also appends to log_collector list if provided.
    """
    result_logs = {}  # {git_id (str): log_message}
    issue_ids = planned_tasks['GIT ID']
    milestone_names = planned_tasks['Milestone']

    for idx, row in df.iterrows():
        issue_id = issue_ids.iloc[idx]
        milestone_name = milestone_names.iloc[idx]
        milestone_id = row.get('milestone_id')
        project_id = row.get('project_id')
        issue_id_str = str(issue_id)

        if pd.isna(milestone_name) or str(milestone_name).strip() in ["", "0"]:
            log_msg = f"⏭️ Skipped milestone update for issue {issue_id_str} — invalid milestone: '{milestone_name}'"
        else:
            log_msg = update_milestone(project_id, issue_id, milestone_id)

        result_logs[issue_id_str] = log_msg

        if log_collector is not None:
            log_collector.append(f"{issue_id_str} {log_msg}")

        time.sleep(0.5)

    return result_logs
