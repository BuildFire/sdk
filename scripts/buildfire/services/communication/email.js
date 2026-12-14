if (typeof (buildfire) == 'undefined') throw ('please add buildfire.js first to use BuildFire services');

if (typeof (buildfire.services) == 'undefined') buildfire.services = {};

if (typeof (buildfire.services.communication) == 'undefined') buildfire.services.communication = {};

if (typeof (buildfire.services.communication.email) == 'undefined') buildfire.services.communication.email = {};

/**
 * Sends the email set up in a sendAutomatedEmail action item through the app's email account; credentials never reach
 * the plugin or the app. The app owner sets the email up (recipients, content, sender name, reply-to) in the action
 * builder, e.g. from the plugin's control with buildfire.actionItems.showDialog, which signs it on save. The plugin
 * passes the saved action item as is: the server checks its signature and sends only what was signed, so the email
 * can't be changed in the app. Recipients must also be allowed by the app's recipient policy.
 * buildfire.actionItems.execute(actionItem) sends it the same way.
 * @param {Object} options
 * @param {Object} options.actionItem - the saved sendAutomatedEmail action item, with its signature
 * @param {Object[]} [options.actionItem.attachments] - [{ filename, type, content }], content is a File or Blob; filename and type default to the File's own. Not signed: set it right before sending, and don't save it with the action item (files don't survive being saved as JSON)
 */

/**
 * @callback cb
 * @param {Object} error - { code, message, serviceMessage, hint }; signatureRequired / invalidSignature when the action item wasn't saved in the action builder or was changed; recipientNotAllowed and invalidRecipient also have notAllowed and invalid.
 *   serviceMessage is SendGrid's own reason when SendGrid refused the email. hint, when present, says what the app's owner
 *   can do about it (e.g. turn on email sending, verify the sender in SendGrid): show it to the owner, not to app users.
 *   Codes: notEnabled, notConfigured, notLoggedIn, recipientNotAllowed, senderNotVerified, limitReached, forbidden, serviceError
 * @param {Object} result - { sent, messageId, recipients, notAllowed, invalid } - notAllowed: skipped by the app's recipient policy; invalid: skipped as malformed.
 *   sent means SendGrid accepted the email, not that it was delivered. Message delivery isn't guaranteed. If you're
 *   seeing delivery issues, check your SendGrid account or contact SendGrid support.
 */
buildfire.services.communication.email.send = function (options, cb) {
	var packetId = null;
	var command = 'communication.email.send';

	var packet = new Packet(packetId, command, options);
	buildfire._sendPacket(packet, cb);
};
