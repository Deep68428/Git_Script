import pandas as pd
from dateutil import parser

# ✅ GLOBAL CACHE
cached_tasks = None

def convert_to_yyyy_mm_dd(date_str):
    try:
        if pd.isna(date_str) or date_str == "" or date_str == 0:
            return 0
        parsed_date = parser.parse(str(date_str))
        return parsed_date.strftime('%Y-%m-%d')
    except (ValueError, TypeError):
        return 0

def process_date_column(df, column_name):
    if column_name in df.columns:
        df[column_name] = df[column_name].apply(convert_to_yyyy_mm_dd)

def process_csv(file):
    global cached_tasks  # ✅ Declare global to update the cache

    df = pd.read_excel(file, header=None)

    planned_index = 0
    carryforward_index = df[df[0] == "Carryforwarded Tasks"].index[0] if "Carryforwarded Tasks" in df[0].values else None
    unplanned_index = df[df[0] == "Unplanned Tasks"].index[0] if "Unplanned Tasks" in df[0].values else None

    planned_columns = df.iloc[planned_index + 1].tolist() if planned_index + 1 < len(df) else []
    carryforward_columns = df.iloc[carryforward_index + 1].tolist() if carryforward_index is not None else []
    unplanned_columns = df.iloc[unplanned_index + 1].tolist() if unplanned_index is not None else []

    planned_tasks = pd.DataFrame()
    carryforward_tasks = pd.DataFrame()
    unplanned_tasks = pd.DataFrame()

    if planned_index is not None:
        end = carryforward_index or unplanned_index or len(df)
        planned_tasks = df.iloc[planned_index + 2:end].reset_index(drop=True).dropna(how="all").fillna("")
        if planned_columns:
            planned_tasks.columns = planned_columns

    if carryforward_index is not None:
        end = unplanned_index or len(df)
        carryforward_tasks = df.iloc[carryforward_index + 2:end].reset_index(drop=True).dropna(how="all").fillna("")
        if carryforward_columns:
            carryforward_tasks.columns = carryforward_columns

    if unplanned_index is not None:
        unplanned_tasks = df.iloc[unplanned_index + 2:].reset_index(drop=True).dropna(how="all").fillna("")
        if unplanned_columns:
            unplanned_tasks.columns = unplanned_columns

    for df_section in [planned_tasks, carryforward_tasks, unplanned_tasks]:
        process_date_column(df_section, 'Planned RFR Date')
        process_date_column(df_section, 'Development End Date')

    # ✅ Store in global cache
    cached_tasks = (planned_tasks, carryforward_tasks, unplanned_tasks)

    return cached_tasks
