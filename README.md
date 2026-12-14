# Mehndi Night Desk

The public website is the laptop token-control screen. Open `?display=1` on the TV for the large token display.

## Enable live laptop-to-TV updates

The site uses a Google Apps Script web app as a small shared queue. It needs no app installation on the TV or laptop.

1. Sign in to [Google Apps Script](https://script.google.com/) and create a new project.
2. Replace the contents of `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs), then save.
3. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and **Who has access: Anyone**, then deploy and authorize it.
4. On the laptop site, open **Settings** and click **Save & connect**. The supplied deployment URL is prefilled; replace it if you redeploy the script and get a new URL.
5. Use **Open TV display** from the laptop. That link includes the sync URL; keep using that link on the TV. Updates appear within a few seconds.

The Apps Script URL is a shared access link: anyone who obtains it can read and change the queue. Do not use it for private information. The website does not send Google passwords or account credentials.
