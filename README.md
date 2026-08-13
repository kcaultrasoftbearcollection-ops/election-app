# Singapore General Election App

## Overview
This application is designed to help people understand Singapore election information through a role-based web experience. It combines a React frontend, an Express backend, and a MySQL database, and supports both civilian access and government-style administrative review.

The app currently supports:
- user login with role-based access
- map-based viewing of electoral boundaries by year
- dashboard-based exploration of election results and filtering by year, constituency, and party
- role-aware behaviour that limits civilian users to their relevant constituency while allowing government users broader access

## Quick start
1. Start the DB and app services with Docker Compose:
   docker compose up -d

2. If running locally without Docker:
   cd server
   npm install
   npm run dev

   cd ../client
   npm install
   npm start

3. Open the app in a browser:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

4. Demo login accounts:
   - Civilian voter: username `civilian`, password `password`
   - Government user: username `government`, password `password`

## Personas
These personas represent the intended end users of the election app and guide the product decisions, UI design, and access logic.

### Persona 1: Maya Tan — Civilian voter
- Name and role: Maya Tan, first-time voter and working adult
- Context of use: Maya uses the app on her phone and laptop before and during election periods. She wants a simple way to understand where she votes, who is standing in her area, and what the election results mean for her.
- Information goals and jobs-to-be-done:
  - identify her electoral boundary and constituency
  - understand candidate and party information relevant to her area
  - compare election information in plain language without needing technical knowledge
  - feel confident making informed decisions based on clearly presented results
- Pain points and usability needs:
  - political vocabulary can feel confusing or overly technical
  - too much raw data can feel overwhelming
  - she needs a clear view that is relevant to her own area, not many unrelated datasets
  - she needs trustworthy, understandable information with visible context
- Implications for the app:
  - Login should present a simple civilian experience and keep default access focused on the user’s own constituency.
  - The map should highlight the relevant area clearly and explain the boundary in simple terms.
  - The dashboard should prioritise accessible filters and summary information, not just raw tables.
  - Access control should restrict a civilian user to their assigned constituency unless they are explicitly given broader permissions.

### Persona 2: Daniel Koh — Government user / election administrator
- Name and role: Daniel Koh, election operations officer
- Context of use: Daniel works in a government or administrative setting and reviews election information regularly for reporting, analysis, and operational coordination. He uses a laptop in a work environment and needs accurate data quickly.
- Information goals and jobs-to-be-done:
  - review boundary data by year across multiple constituencies
  - compare results and candidate information across historical election periods
  - support public communication and internal oversight with reliable summaries
  - understand broad patterns without losing track of important local details
- Pain points and usability needs:
  - large datasets are difficult to navigate without filters
  - historically relevant boundary changes can be hard to compare across years
  - administrative users need consistent, accurate, and fast access to election information
  - incomplete or inconsistent data must be visible with clear error or empty states
- Implications for the app:
  - Government login should open a broader dashboard with filters by year, constituency, and party.
  - The map should support year-based boundary viewing and comparison across historical periods.
  - Dashboard filters should enable cross-constituency analysis and historical review.
  - Access control should be wider than civilian access so government users can review aggregated election data.

## User stories
The following user stories are written against the personas above and follow the standard template: “As a <role>, I want <action> so that <benefit>.”

### Login and role-based access
- As a civilian voter, I want to log in with a role-based account so that I can access election information that is relevant to my constituency.
  - Acceptance criteria:
    - a user can log in using credential fields or a role preset
    - the system identifies the user as `civilian`
    - the app returns only constituency-relevant results for the logged-in civilian user
    - the user is directed to the map and dashboard pages after successful login

- As a government user, I want to log in with a broader administrative role so that I can review election information across multiple constituencies and years.
  - Acceptance criteria:
    - a user can log in as `government`
    - the user is granted access to broader result sets and dashboard filters
    - the app clearly distinguishes the government role from the civilian role in the UI

### Viewing electoral boundaries on a map by year
- As a civilian voter, I want to view my constituency boundary on the map so that I understand which electoral area I belong to.
  - Acceptance criteria:
    - the map shows electoral boundaries visually on the page
    - the user can select a year from a list or dropdown to view the corresponding boundary data
    - the selected constituency is visually highlighted and easy to identify
    - the app shows the user’s relevant area without requiring them to know technical boundary terminology

- As a government user, I want to switch between boundary years on the map so that I can review historical changes and compare how territories have shifted over time.
  - Acceptance criteria:
    - a year selector is available on the map page
    - the map requests and renders boundary data for the selected year
    - the interface makes it clear when a different election year is being displayed
    - year changes update the map without breaking the page or data display

### Dashboard and election data exploration
- As a civilian voter, I want to view election data for my constituency in the dashboard so that I can understand local results and candidate information.
  - Acceptance criteria:
    - the dashboard displays election results relevant to the user’s constituency
    - the user can filter by year and see the result set update
    - the results table contains clear information such as constituency, winner, party, and vote count
    - the dashboard includes enough context to help the user understand what the numbers represent

- As a government user, I want to filter election information by year, constituency, and party so that I can review historical election patterns efficiently.
  - Acceptance criteria:
    - dashboard filters allow selection by year, constituency, and party
    - the filtered result set updates immediately when selections change
    - government users can see broader results beyond a single constituency
    - the page remains usable when no filter is applied or a filter returns no results

### Additional role-aligned user stories
- As a civilian voter, I want the app to show concise, understandable summaries of selected areas so that I can interpret election information without needing specialist knowledge.
  - Acceptance criteria:
    - summary text is available next to the map or selected constituency details
    - the language explains what the selected constituency means for the user
    - difficult political terms are reduced or explained in simple language

- As a government user, I want operational notes and broader context in the map and dashboard so that I can compare data across election cycles and support reporting tasks.
  - Acceptance criteria:
    - the government view includes context-specific notes or summary panels
    - the dashboard displays broader data patterns and filtering options
    - the UI supports repeated review of boundary and results data across multiple years

## Notes on implementation and access control
- The app uses role-based access to distinguish between civilian and government users.
- Civilian access is constrained to the assigned constituency so the experience is relevant and easier to understand.
- Government access is broader so administrators can review multiple constituencies and apply historical filters.
- These persona-driven distinctions are reflected in the login flow, map behaviour, and dashboard structure.

## Test Procedures
The following test procedures verify both technical correctness and usability for the personas. Each test maps to the acceptance criteria above and is designed to check that the app supports the intended end users, not just that the code runs.

### Test 1 — Civilian login and role-based access
- Goal: verify that a civilian user can authenticate and only sees relevant constituency information.
- Steps:
  1. Open the login page.
  2. Select the Civilian voter preset or enter username `civilian` and password `password`.
  3. Submit the form.
  4. Verify the user is redirected to the map page and sees the Civilian voter view.
  5. Confirm the dashboard only shows the assigned constituency results.
- Acceptance criteria covered:
  - civilian login works with a role-based account
  - the system identifies the user as `civilian`
  - the app returns only constituency-relevant results for the logged-in civilian user
  - the user is directed to the map and dashboard pages after successful login
- Persona alignment:
  - This directly supports Maya Tan’s need to get information relevant to her own area without being overloaded by unrelated data.
- Tools used:
  - Browser and local app UI, plus Docker Compose-backed backend for login validation.
- Screenshots/demo notes:
  - Capture the login screen and successful map/dashboard view showing the user’s constituency context.

### Test 2 — Government login and broader access
- Goal: verify that a government user has access to broader election views.
- Steps:
  1. Open the login page.
  2. Select the Government user preset or enter username `government` and password `password`.
  3. Submit the form.
  4. Verify the user is redirected to the map and can see broader data in the dashboard.
- Acceptance criteria covered:
  - government login works with a role-based account
  - the user is granted access to broader result sets and dashboard filters
  - the app clearly distinguishes the government role from the civilian role in the UI
- Persona alignment:
  - Supports Daniel Koh’s operational need to review multiple constituencies and historical patterns efficiently.
- Tools used:
  - Browser, app UI, backend API checks via Postman or curl.

### Test 3 — Map rendering by year
- Goal: verify the map changes correctly when a year is selected.
- Steps:
  1. Log in as civilian or government user.
  2. Open the map page.
  3. Select a year such as 2011, 2015, 2020, or 2025.
  4. Observe the boundary file requested by the client and confirm the map updates.
  5. Click a constituency polygon and verify the side panel updates with the selected constituency information.
- Acceptance criteria covered:
  - a year selector is available on the map page
  - the map requests and renders boundary data for the selected year
  - the interface makes it clear when a different election year is being displayed
  - year changes update the map without breaking the page or data display
- Persona alignment:
  - This supports both Maya’s need to understand her area and Daniel’s need to compare historical boundary changes over time.
- Tools used:
  - Browser UI and backend API responses for /api/boundaries?year=<year>.

### Test 4 — Dashboard filtering and data display
- Goal: verify filter logic and data accuracy in the dashboard.
- Steps:
  1. Log in as the government user.
  2. Open the dashboard.
  3. Change the year filter.
  4. Apply a constituency filter and then a party filter.
  5. Confirm the result set changes and the table reflects the selected data.
  6. Repeat the procedure as a civilian user and verify the dashboard only shows records for the user’s constituency.
- Acceptance criteria covered:
  - dashboard filters allow selection by year, constituency, and party
  - the filtered result set updates immediately when selections change
  - government users can see broader results beyond a single constituency
  - civilian users only see data relevant to their own constituency
- Persona alignment:
  - Supports Maya’s need for clarity and Daniel’s need for efficient operational review.
- Tools used:
  - Browser UI and API calls to /api/results?year=...&constituency=...&party=...

### Test 5 — Handling unavailable data and slow responses
- Goal: verify the app behaves clearly when data is missing, delayed, or confusing.
- Steps:
  1. Trigger a failed data call or temporarily remove a JSON/GeoJSON file or mock a slow API response.
  2. Observe the app’s loading state and error message.
  3. Check that empty or missing data is represented by a clear empty state instead of a broken UI.
  4. Review the wording used in summary panels and map detail cards for clarity and plain-language usability.
- Acceptance criteria covered:
  - clear handling of missing or unavailable data
  - visible error states and recovery-friendly messaging
  - understandable language for users who are not election experts
- Persona alignment:
  - This addresses Maya’s need for clarity and trust, and Daniel’s need for accurate operational review when datasets are incomplete or delayed.
- Tools used:
  - Browser, backend API inspection, temporary file manipulation for test conditions, and manual user review.

### Test 6 — User-centred review of clarity and trust
- Goal: verify the interface is understandable and usable for the intended personas.
- Steps:
  1. Ask a civilian tester to review the map and dashboard and explain which constituency they are looking at.
  2. Ask a government tester to review the filters and historical year selection.
  3. Confirm that the app language, summary text, and information flow are understandable without specialist knowledge.
- Acceptance criteria covered:
  - clear processing of election terminology by persona
  - accessible information architecture for both roles
  - support for people with limited election knowledge and operational users with a more technical workflow
- Persona alignment:
  - This test validates the design decisions against real user needs rather than just technical correctness.
- Tools used:
  - Manual usability review, lightweight user testing, and AI-assisted review of wording clarity where appropriate.

### AI and external tool note
- The project used Docker Compose for local test execution and verification of backend/frontend integration.
- If needed during debugging, AI tools were used to review error logs, propose fixes for role-aware access logic, and improve wording in the UI and documentation.
- No proprietary external systems were required beyond the local Docker environment and standard browser/API testing.

## Software Design Description
The system is designed around a simple full-stack architecture: a React frontend, an Express backend, and a MySQL database. The app separates concerns between authentication, role-aware access control, map rendering, and dashboard filtering, while keeping the architecture understandable for the education-focused exercise.

### High-level architecture
- Frontend: React app using routing and pages for login, map, and dashboard
- Backend: Express API with middleware for JWT validation and role-aware filtering
- Database: MySQL stores user accounts, role assignment, constituency assignment, and sample seed data
- External data source: public or sample electoral data and GeoJSON boundary files in server/seed and server/data, with a design intention to support future data.gov.sg integration

### Key flows

#### Sequence diagram: Login flow
```mermaid
sequenceDiagram
    participant User as End User
    participant Frontend as React Frontend
    participant Backend as Express API
    participant DB as MySQL

    User->>Frontend: Enter username/password
    Frontend->>Backend: POST /api/auth/login
    Backend->>DB: Query user by username
    DB-->>Backend: Return user record with role and constituency_id
    Backend->>Backend: Build JWT payload with role/constituency
    Backend-->>Frontend: Return JWT token + role info
    Frontend->>Frontend: Store token in localStorage
    Frontend->>Frontend: Redirect to /map or /dashboard
```

#### Sequence diagram: Load boundaries for selected year
```mermaid
sequenceDiagram
    participant User as End User
    participant Frontend as React Frontend
    participant Backend as Express API
    participant Files as GeoJSON Files

    User->>Frontend: Select boundary year
    Frontend->>Backend: GET /api/boundaries?year=2020
    Backend->>Backend: Validate JWT auth token
    Backend->>Files: Read constituencies_2020.geojson if present
    Files-->>Backend: Return GeoJSON boundary data
    Backend-->>Frontend: Send GeoJSON payload
    Frontend->>Frontend: Render map polygons and highlights
```

#### Sequence diagram: Load dashboard data with filters
```mermaid
sequenceDiagram
    participant User as End User
    participant Frontend as React Frontend
    participant Backend as Express API
    participant DB as MySQL
    participant Data as JSON result data

    User->>Frontend: Select year / constituency / party
    Frontend->>Backend: GET /api/results?year=2020&constituency=Ang Mo Kio&party=PAP
    Backend->>Backend: Validate JWT and role
    alt civilian user
        Backend->>DB: Resolve assigned constituency_id
        DB-->>Backend: Return constituency name
        Backend->>Backend: Filter results to that constituency only
    else government user
        Backend->>Backend: Allow broader result set
    end
    Backend->>Data: Load election result records
    Data-->>Backend: Return matching records
    Backend-->>Frontend: Send filtered result set
    Frontend->>Frontend: Render dashboard table and summary information
```

### Design decisions

#### 1. Role-aware access control
- The backend stores each user’s role and constituency in MySQL.
- JWT payloads carry the role and constituency_id to downstream API calls.
- For a civilian user, /api/results enforces a dataset restriction to their assigned constituency.
- For a government user, results are not restricted in the same way, allowing broader analysis.
- This design directly supports the two personas:
  - Maya Tan needs a context-relevant, simplified view.
  - Daniel Koh needs wider, operational, data-rich review.

#### 2. Boundary data by year
- Boundary display is based on selected year, with the frontend sending the chosen year to /api/boundaries.
- The backend checks for year-specific GeoJSON files before falling back to the default boundary file.
- This design supports comparisons across election years and reflects the brief’s requirement that voters and administrators can view how boundaries change over time.

#### 3. API error handling
- Authentication failures return clear 401 responses with errors such as missing or invalid tokens.
- Missing boundary files return a 404 error with a useful message.
- Data load failures surface as UI-level user messages instead of blank screens.
- These patterns help the app maintain trust for the personas by ensuring unclear states are visible and not silently broken.

#### 4. External data and transformation strategy
- For this exercise, the system uses local JSON and GeoJSON files stored under server/data and server/seed.
- This keeps the app easy to run and test locally while still simulating the workflow that would later connect to data.gov.sg.
- The design is intentionally layered so that data can later be transformed into normalized MySQL records or replaced with live government datasets without changing the UI contract.
- External data should be cached or normalized before use in production, especially for historical boundary files and large election result sets.

#### 5. Persona support through UX choices
- Civilian users are shown simplified map summaries and a narrower result view.
- Government users get broader filters and operational context.
- The architecture is deliberately shaped around these needs rather than a generic user model, which helps the project remain aligned with the assignment’s personas.

## Future extension ideas
- add richer role-specific dashboard layouts for each persona
- connect results and boundaries to live or more complete data from data.gov.sg
- improve the security model with hashed passwords and more robust RBAC
- add glossary/help content for unfamiliar election terms
