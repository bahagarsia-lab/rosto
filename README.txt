SPROUT: focus app. Site: https://bahagarsia-lab.github.io/rosto/
Update the site: upload all files of this folder to GitHub (repo rosto), then paste firestore.rules into Firebase -> Firestore -> Rules -> Publish.
Android app: android-build.yml goes to .github/workflows/android.yml (GitHub Actions builds the APK; icon switches by season).
Google Play: keygen-key.yml creates the signing key once (needs secret GH_PAT); run android.yml with release=true to get the AAB.
Developer: Baratov B
