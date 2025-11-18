# Location Data Import

## Overview
This script imports Indian state and district data from the Excel file into the `locations_master` table.

## Prerequisites
- The Excel file `india_states_districts_template.xlsx` should be in the `scripts/` directory
- Supabase credentials should be configured in `.env`

## How to Run

1. Install dependencies (if not already installed):
```bash
npm install
```

2. Run the import script:
```bash
npm run tsx scripts/import-locations.ts
```

Or using npx:
```bash
npx tsx scripts/import-locations.ts
```

## What it Does
- Reads all sheets from the Excel file
- Extracts state and district data
- Removes duplicates and empty rows
- Imports data in batches of 100 rows to the `locations_master` table
- Displays import progress and results

## Data Format
The script expects the following columns in the Excel file:
- `state_name`: Full name of the state/UT
- `state_code`: 2-letter state code (e.g., TN, AP)
- `state_type`: Either "STATE" or "UT"
- `district_name`: District name (optional for state-only rows)
- `district_short_code`: Short code for district (optional)

## Troubleshooting
If import fails:
1. Check that the Excel file exists in the scripts directory
2. Verify Supabase credentials in `.env`
3. Ensure the `locations_master` table exists in the database
4. Check for data format issues in the Excel file
