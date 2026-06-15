import requests
import os
import time
import pandas as pd

ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN")
GITLAB_URL = os.getenv("GITLAB_URL")
headers = {'PRIVATE-TOKEN': ACCESS_TOKEN}


def safe_get(url, headers, max_retries=5):
    for attempt in range(max_retries):
        try:
            response = requests.get(url, headers=headers)
            if response.status_code == 429:
                wait = int(response.headers.get("Retry-After", 2 ** attempt))
                time.sleep(wait)
            else:
                return response
        except Exception:
            time.sleep(2)
    return None


def fetch_data_from_gitlab(planned_tasks):
    data = {
        'git_id': [],
        'project_id': [],
        'milestone_id': [],
        'labels': [],
        'time_estimate': [],
        'assignee_id': [],
    }

    for _, row in planned_tasks.iterrows():
        issue_id = row.get('GIT ID')
        title = str(row.get('GIT Title', '')).strip()
        dev = str(row.get('Developer', '')).strip()
        qa = str(row.get('QA', '')).strip()
        milestone_title = str(row.get('Milestone', '')).strip()

        if not issue_id:
            continue

        assignee_name = dev if dev else qa
        data['git_id'].append(issue_id)

        issue_url = f"{GITLAB_URL}/groups/39/issues?iids[]={issue_id}&search={title}"
        milestone_url = f"{GITLAB_URL}/groups/39/milestones?search={milestone_title}" if milestone_title else None

        issue_res = safe_get(issue_url, headers)
        milestone_res = safe_get(milestone_url, headers) if milestone_url else None

        if issue_res and issue_res.status_code == 200 and issue_res.json():
            issue = issue_res.json()[0]

            # Project ID and time estimate
            data['project_id'].append(issue.get('project_id', 0))
            data['time_estimate'].append(issue.get('time_stats', {}).get('time_estimate', 0))

            # Label Check
            issue_labels = issue.get('labels', [])
            is_qa_label = any(label in issue_labels for label in ['QA', 'Testing'])
            data['labels'].append(is_qa_label)

            # Assignee ID
            user_id = None
            if assignee_name:
                user_url = f"{GITLAB_URL}/users?search={assignee_name}"
                user_res = safe_get(user_url, headers)
                if user_res and user_res.status_code == 200 and user_res.json():
                    user_id = user_res.json()[0]['id']
            data['assignee_id'].append(user_id if user_id else 0)

            # Milestone ID
            if milestone_res and milestone_res.status_code == 200 and milestone_res.json():
                data['milestone_id'].append(milestone_res.json()[0].get('id', 0))
            else:
                data['milestone_id'].append(0)

        else:
            data['project_id'].append(0)
            data['milestone_id'].append(0)
            data['labels'].append(False)
            data['time_estimate'].append(0)
            data['assignee_id'].append(0)

        time.sleep(0.5)  # GitLab API rate limit protection

    # Build and clean final DataFrame
    df = pd.DataFrame(data)
    df.fillna(0, inplace=True)
    df[['project_id', 'milestone_id', 'assignee_id']] = df[['project_id', 'milestone_id', 'assignee_id']].astype(int)
    df['labels'] = df['labels'].astype(bool)

    return df
