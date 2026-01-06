
# Contribution Team - Management Portal

A high-fidelity web application for team contribution management.

## GitHub Deployment Instructions

To host this on your GitHub account:

1.  **Initialize Git**: 
    ```bash
    git init
    git add .
    git commit -m "initial commit"
    ```
2.  **Create Repository**: Create a new repo on GitHub and link it:
    ```bash
    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
    git branch -M main
    git push -u origin main
    ```
3.  **Enable GitHub Pages**:
    - Go to your repo on GitHub.
    - Go to **Settings** > **Pages**.
    - Under **Build and deployment** > **Source**, select **GitHub Actions**.

The provided workflow in `.github/workflows/deploy.yml` will now automatically build and host your site every time you push code.

## Technical Requirements
- **Node.js**: Version 22.x is recommended.
- **Build Engine**: Vite 6.
- **UI Framework**: React 19 + Tailwind CSS.

## Default Credentials
- **Manager ID**: `ADMIN`
- **Password**: `admin`
