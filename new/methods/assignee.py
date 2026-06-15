# import os
# import time
# import requests
# from urllib.parse import quote
# import pandas as pd

# ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN")
# GITLAB_URL = os.getenv("GITLAB_URL")
# headers = {'PRIVATE-TOKEN': ACCESS_TOKEN}


# def update_assignee_details(project_id, issue_id, user_id):
#     if all([project_id, issue_id, user_id]) and project_id != 0 and issue_id != 0 and user_id != 0:
#         url = f"{GITLAB_URL}/projects/{project_id}/issues/{issue_id}"
#         data = {'assignee_ids': [user_id]}
        
#         # Uncomment the below line to actually send the request
#         # response = requests.put(url, headers=headers, data=data)
#         # if response.status_code != 200:
#         #     return f"❌ Failed to update assignee: {response.text}"
        
#         return f"✅ Assigned to user ID {user_id}"
#     else:
#         return "❌ Skipped — Missing project_id/user_id/issue_id"


# def get_gitlab_user_id_by_name(name):
#     if not name or name == 0:
#         return None

#     try:
#         search_url = f"{GITLAB_URL}/users?search={quote(name)}"
#         response = requests.get(search_url, headers=headers)
#         if response.status_code == 200 and response.json():
#             return response.json()[0]['id']
#     except Exception:
#         pass
#     return None


# def is_valid(name):
#     return isinstance(name, str) and name.strip() != ""


# def update_assignee(planned_tasks, gitlab_data):
#     """
#     Assign issues to QA or Developer based on labels from gitlab_data.
#     planned_tasks: DataFrame from uploaded Excel
#     gitlab_data: DataFrame from get_data.fetch_data_from_gitlab()
#     Returns:
#         result_logs: dict {git_id: status message}
#         terminal_logs: list of strings
#     """
#     result_logs = {}
#     terminal_logs = []

#     for idx, row in gitlab_data.iterrows():
#         try:
#             project_id = row.get('project_id')
#             git_id = str(row.get('git_id')).strip()
#             label_present = row.get('labels') == True

#             if not git_id or git_id not in planned_tasks['GIT ID'].astype(str).values:
#                 result_logs[git_id] = "❌ Skipped — Git ID not found in Excel"
#                 terminal_logs.append(f"{git_id} ❌ Skipped — Git ID not found in Excel")
#                 continue

#             excel_row = planned_tasks[planned_tasks['GIT ID'].astype(str) == git_id].iloc[0]
#             issue_id = excel_row.get('GIT ID')
#             qa = excel_row.get('QA', '')
#             dev = excel_row.get('Developer', '')

#             # Select assignee based on label presence
#             assignee_name = qa.strip() if is_valid(qa) and label_present else dev.strip() if is_valid(dev) else None

#             if not is_valid(assignee_name):
#                 msg = "❌ Skipped — No valid QA or Developer name"
#                 result_logs[git_id] = msg
#                 terminal_logs.append(f"{git_id} {msg}")
#                 continue

#             user_id = get_gitlab_user_id_by_name(assignee_name)
#             if user_id:
#                 log_msg = update_assignee_details(project_id, issue_id, user_id)
#             else:
#                 log_msg = f"❌ Skipped — No GitLab user ID found for {assignee_name}"

#             result_logs[git_id] = log_msg
#             terminal_logs.append(f"{git_id} {log_msg}")

#             time.sleep(2.5)  # API rate limit

#         except Exception as e:
#             err_msg = f"❌ Error processing issue {row.get('git_id', 'UNKNOWN')}: {e}"
#             result_logs[str(row.get('git_id', 'UNKNOWN'))] = err_msg
#             terminal_logs.append(err_msg)

#     return result_logs, terminal_logs

















import os
import time
import requests
import pandas as pd
from urllib.parse import quote


# Load environment variables
ACCESS_TOKEN = os.getenv("PRIVATE_TOKEN") 
GITLAB_URL = os.getenv("GITLAB_URL")
headers = {'PRIVATE-TOKEN': ACCESS_TOKEN}


def update_assignee_details(project_id, issue_id, user_id):
    """
    Update GitLab issue with given user_id as assignee.
    """
    if all([project_id, issue_id, user_id]) and project_id != 0 and issue_id != 0 and user_id != 0:
        url = f"{GITLAB_URL}/projects/{project_id}/issues/{issue_id}"
        data = {
            'assignee_ids': [user_id]
        }

        print(f"✅ Updating assignee for issue {issue_id} to user ID {user_id}")
        
        # Uncomment below to actually send the update:
        response = requests.put(url, headers=headers, data=data)
        if response.status_code == 200:
            print(f"✅ Assignee updated for issue {issue_id}")
        else:
            print(f"❌ Failed to update assignee for issue {issue_id}: {response.text}")
        return f"✅ Assigned to user ID {user_id}"
    else:
        print(f"⚠️ Skipping issue {issue_id}: Missing or invalid project_id/issue_id/user_id")
        return "❌ Skipped — Missing project_id/user_id/issue_id"





def get_gitlab_user_id_by_name(name):
    """
    Search GitLab for a user ID by name.
    """
    if not name or name == 0:
        return None

    search_url = f"{GITLAB_URL}/users?search={quote(name)}"
    response = requests.get(search_url, headers=headers)

    if response.status_code == 200 and response.json():
        return response.json()[0]['id']
    else:
        print(f"⚠️ Could not find GitLab user for name: {name}")
        return None

def is_valid(name):
    return isinstance(name, str) and name.strip() != ""


# def update_assignee(planned_tasks, df):
#     """
#     Logic:
#     - QA & Dev + label (QA/Testing) → QA
#     - QA & Dev + no label → Dev
#     - Only QA → QA
#     - No QA & No Dev → Skip
#     """
#     issue_ids = planned_tasks['GIT ID']
#     dev_names = planned_tasks['Developer']
#     qa_names = planned_tasks['QA']
#     labels = df['labels']
    

#     for idx, row in df.iterrows():
#         project_id = row['project_id']
#         issue_id = issue_ids.iloc[idx]
#         dev = dev_names.iloc[idx]
#         qa = qa_names.iloc[idx]
#         label_present = labels.iloc[idx] == True  # Assuming this means any label like 'QA' or 'Testing' is present

#         assignee_name = None

#         if is_valid(qa) and not is_valid(dev) and label_present:
#             # ✅ Rule: Any label present, no dev, only QA → assign to QA
#             assignee_name = qa.strip()
#         elif is_valid(qa) and is_valid(dev):
#             assignee_name = qa.strip() if label_present else dev.strip()
#         elif is_valid(qa):
#             assignee_name = qa.strip()
#         elif is_valid(dev):
#             assignee_name = dev.strip()
#         else:
#             print(f"❌ Skipping assignee update for issue {issue_id} — No QA or Developer name provided")
#             continue

#         print(f"👤 Candidate assignee for issue {issue_id}: {assignee_name}")
#         user_id = get_gitlab_user_id_by_name(assignee_name)

#         if user_id:
#             update_assignee_details(project_id, issue_id, user_id)
#             time.sleep(0.5)
#         else:
#             print(f"⚠️ Skipping issue {issue_id} — No user ID found for {assignee_name}")
#     print("✅ Assignee update process completed.")



def update_assignee(planned_tasks, gitlab_data):
    """
    Assign issues to QA or Developer based on labels from gitlab_data.
    planned_tasks: DataFrame from uploaded Excel
    gitlab_data: DataFrame from get_data.fetch_data_from_gitlab()
    Returns:
        result_logs: dict {git_id: status message}
        terminal_logs: list of strings
    """
    result_logs = {}
    terminal_logs = []

    for idx, row in gitlab_data.iterrows():
        try:
            project_id = row.get('project_id')
            git_id = str(row.get('git_id')).strip()
            label_present = row.get('labels') == True

            if not git_id or git_id not in planned_tasks['GIT ID'].astype(str).values:
                result_logs[git_id] = "❌ Skipped — Git ID not found in Excel"
                terminal_logs.append(f"{git_id} ❌ Skipped — Git ID not found in Excel")
                continue

            excel_row = planned_tasks[planned_tasks['GIT ID'].astype(str) == git_id].iloc[0]
            issue_id = excel_row.get('GIT ID')
            qa = excel_row.get('QA', '')
            dev = excel_row.get('Developer', '')

            assignee_name = None

            if is_valid(qa) and not is_valid(dev) and label_present:
                # ✅ Rule: Any label present, no dev, only QA → assign to QA
                assignee_name = qa.strip()
            elif is_valid(qa) and is_valid(dev):
                assignee_name = qa.strip() if label_present else dev.strip()
            elif is_valid(qa):
                assignee_name = qa.strip()
            elif is_valid(dev):
                assignee_name = dev.strip()
            else:
                print(f"❌ Skipping assignee update for issue {issue_id} — No QA or Developer name provided")
                continue
            # Select assignee based on label presence
            # assignee_name = qa.strip() if is_valid(qa) and label_present else dev.strip() if is_valid(dev) else None

            if not is_valid(assignee_name):
                msg = "❌ Skipped — No valid QA or Developer name"
                result_logs[git_id] = msg
                terminal_logs.append(f"{git_id} {msg}")
                continue

            user_id = get_gitlab_user_id_by_name(assignee_name)
            if user_id:
                log_msg = update_assignee_details(project_id, issue_id, user_id)
            else:
                log_msg = f"❌ Skipped — No GitLab user ID found for {assignee_name}"

            result_logs[git_id] = log_msg
            terminal_logs.append(f"{git_id} {log_msg}")

            time.sleep(2.5)  # API rate limit

        except Exception as e:
            err_msg = f"❌ Error processing issue {row.get('git_id', 'UNKNOWN')}: {e}"
            result_logs[str(row.get('git_id', 'UNKNOWN'))] = err_msg
            terminal_logs.append(err_msg)

    return result_logs, terminal_logs

















