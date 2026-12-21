if (typeof (buildfire) == 'undefined') throw ('please add buildfire.js first to use BuildFire services');

if (typeof (buildfire.services) == 'undefined') buildfire.services = {};

if (typeof (buildfire.services.communication) == 'undefined') buildfire.services.communication = {};

if (typeof (buildfire.services.communication.email) == 'undefined') buildfire.services.communication.email = {};

/**
 * Sends an email created in the control with create() through the app's email account; credentials never reach the
 * plugin or the app. The plugin saves the email create() returned and passes it here as is: the server checks its
 * signature, so a signed field can't be changed in the app; a field that wasn't signed is taken as passed here (e.g. an
 * automation's {{...}} variable, filled in). Recipients must also be allowed
 * by the app's recipient policy. An Email action made in the action builder holds one too, and
 * buildfire.actionItems.execute(actionItem) sends it.
 * @param {Object} options
 * @param {Object} options.email - the email create() returned, as saved; change nothing but attachments and the fields that weren't signed
 * @param {Object[]} [options.email.attachments] - [{ filename, type, content }], content is a File or Blob; filename and type default to the File's own. Not signed: add them to the email right before sending, and don't save the email with them (files don't survive being saved as JSON)
 */

/**
 * @callback cb
 * @param {Object} error - { code, message, serviceMessage, hint }; signatureRequired / invalidSignature when the email wasn't created with create() or a signed field was changed, added or removed; recipientNotAllowed and invalidRecipient also have notAllowed and invalid.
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

/**
 * Control only. Creates an email for send(): checks it and signs it with the app's key. Runs as the app's owner, signed
 * in to the control panel; the app (widget) can't create one. Only the fields in signedFields are signed: changing a
 * signed field makes the send fail with invalidSignature, and a field left out is taken from the send() request as it is.
 * Save the returned email as is, then pass it to send() from the widget.
 * @param {Object} options
 * @param {string[]} options.to - recipient addresses
 * @param {string[]} [options.cc] - carbon-copy addresses
 * @param {string[]} [options.bcc] - blind carbon-copy addresses
 * @param {string} [options.contentType] - 'custom' (default: content.subject and content.body) or 'template' (content.templateId and content.templateData)
 * @param {Object} options.content - { subject, body } (subject up to 200 characters, body HTML up to 100 KB), or { templateId, templateData }
 * @param {string} [options.fromName] - sender name, up to 100 characters; defaults to the app's. The sender address is always the app's
 * @param {string} [options.replyTo] - reply-to address; defaults to the app's
 * @param {string[]} [options.signedFields] - the fields to sign, at least one of the fields above; leave one out only when it
 *   must be filled in later (e.g. an automation's {{...}} variable). A listed field left empty is signed as empty, so it can't
 *   be added when sending. Default: all of the fields above.
 */
/**
 * @callback cb
 * @param {Object} error - { code, message }; invalidRecipient (no "to" address, or one isn't valid), invalidRequest (no
 *   content, or signedFields isn't a list of field names or has none of the fields above), invalidContent, contentTooLarge,
 *   tooManyRecipients, appNotFound, serviceError
 * @param {Object} email - the email to save and pass to send(): { type: 'email', ...the fields, signature: { value, keyVersion, fields, signedOn } }
 */
buildfire.services.communication.email.create = function (options, cb) {
	var packetId = null;
	var command = 'communication.email.create';

	var packet = new Packet(packetId, command, options);
	buildfire._sendPacket(packet, cb);
};
