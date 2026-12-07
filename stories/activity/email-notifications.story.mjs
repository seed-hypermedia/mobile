// US-ACT-04 Get notifications by email.
// https://hyper.media/hm/z6MkpVa5nMUR5ZaUEyV1SE48KTNbwTuHRd83RwLgMKc4nGU3/mobile/user-workflows/activity/email-notifications
// The local notify fixture stands in for the email service: no mail is sent, and it marks the address verified on
// request.
import {expectDisabled, fixture, middayClock, letTimePass, readerOnFixture, seeText, waitText, followAppClock} from '../agents/fixture.mjs'

export default {
  id: 'US-ACT-04',
  title: 'Get notifications by email',
  story: 'mobile/user-workflows/activity/email-notifications',
  env: middayClock(),
  async run(t) {
    followAppClock(t)
    await t.step('An identity, "Reader", on the local notify server', async () => {
      await readerOnFixture(t)
      await t.tap('tab-read')
    })
    await t.step('Open the Inbox from the bell on Start', async () => {
      await t.tap('start-inbox')
      await t.see('activity-settings')
    })
    await t.pending('The Inbox opens over the browser with "Done"', 'in review: mobile#2')
    await t.step('Tap the gear: "Email notifications"', async () => {
      await t.tap('activity-settings')
      await seeText(t, 'Email notifications')
    })
    await t.step('Read the status: none yet, "Enable" dimmed', async () => {
      await t.expectText('activity-email-status', 'No email configured')
      await expectDisabled(t, 'activity-email-save', true)
      await t.expectText('activity-email-save', 'Enable')
      await seeText(t, "We'll send a link to verify your address before emailing you notifications.")
    })
    await t.step('Not an address: a red line, nothing saved', async () => {
      await t.type('activity-email-input', 'invalid')
      await t.tap('activity-email-save')
      await t.expectText('activity-email-error', 'Enter a valid email address.')
      await t.expectText('activity-email-status', 'No email configured')
    })
    await t.step('Type an address and tap "Enable": pending, trimmed, lower case', async () => {
      await t.type('activity-email-input', ' Reader@Example.com ')
      await t.tap('activity-email-save')
      await waitText(t, 'activity-email-status', 'Pending verification: reader@example.com')
      await t.expectText('activity-email-help', 'Check your inbox and open the verification link. This screen updates automatically.')
      await t.expectText('activity-email-resend', 'Resend verification email')
    })
    await t.step('Verify in the mail (the fixture stands in)', async () => {
      await fixture('/activity/verify')
    })
    await t.step('Within a few seconds it reads "Verified"', async () => {
      await letTimePass(t, 4000)
      await waitText(t, 'activity-email-status', 'Verified: reader@example.com', 20000)
      await t.gone('activity-email-resend')
    })
    await t.step('Change it later, or turn it off', async () => {
      await t.expectText('activity-email-save', 'Change')
      await t.type('activity-email-input', 'new@example.com')
      await t.tap('activity-email-save')
      await waitText(t, 'activity-email-status', 'Pending verification: new@example.com')
      await t.tap('activity-email-off')
      await waitText(t, 'activity-email-status', 'No email configured')
      await t.gone('activity-email-off')
    })
    await t.step('Leave: back to the Inbox', async () => {
      await t.back()
      await t.see('activity-unread-count')
    })
    await t.pending('Tap "Done" to return to the browser', 'in review: mobile#2')
  },
}
