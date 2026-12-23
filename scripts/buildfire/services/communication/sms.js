if (typeof (buildfire) == 'undefined') throw ('please add buildfire.js first to use BuildFire services');

if (typeof (buildfire.services) == 'undefined') buildfire.services = {};

if (typeof (buildfire.services.communication) == 'undefined') buildfire.services.communication = {};

if (typeof (buildfire.services.communication.sms) == 'undefined') buildfire.services.communication.sms = {};

/**
 * Sends an SMS created in the control with create() through the app's own Twilio account; credentials never reach the
 * plugin or the app. The plugin saves the SMS create() returned and passes it here as is: the server checks its
 * signature, so a signed field can't be changed in the app; a field that wasn't signed is taken as passed here (e.g. an
 * automation's {{...}} variable, filled in). An SMS action made in the action
 * builder holds one too, and buildfire.actionItems.execute(actionItem) sends it. Each number gets its own SMS.
 * Recipients must also be allowed by the app's recipient policy, like email's: by default the user's own verified
 * number, the app's registered users' verified numbers and the owner's whitelisted numbers. The owner can also allow
 * unverified numbers, or only the user's own number.
 * @param {Object} options
 * @param {Object} options.sms - the SMS create() returned, as saved; change nothing but the fields that weren't signed
 */
/**
 * @callback cb
 * @param {Object} error - { code, message, serviceMessage, hint }; signatureRequired / invalidSignature when the SMS wasn't created with create() or a signed field was changed, added or removed; serviceMessage is Twilio's own reason when Twilio refused or failed the SMS.
 *   recipientNotAllowed and invalidRecipient also have notAllowed and invalid, a send where every number failed has failed.
 *   Twilio refusals: invalidMobile, smsNotSupported, blocked, unsubscribed (the number replied STOP), limitReached (the app's
 *   Twilio account limit), forbidden (refused for another reason, e.g. the sender setup or a trial account; see serviceMessage;
 *   retrying won't help), notConfigured, notEnabled, notLoggedIn, serviceError.
 *   hint, when present, says what the app's owner can do about it (e.g. turn on Sending SMS, check the Twilio account, the
 *   recipient settings): show it to the owner, not to app users.
 * @param {Object} result - { sent, messageIds, recipients, failed, notAllowed, invalid } - failed: [{ to, code, message, serviceMessage }] refused by Twilio; notAllowed: skipped by the app's recipient policy; invalid: skipped as malformed.
 *   sent and recipients mean Twilio accepted the SMS, not that it was delivered. Message delivery isn't guaranteed. If
 *   you're seeing delivery issues, check your Twilio account or contact Twilio support.
 */
buildfire.services.communication.sms.send = function (options, cb) {
	var packetId = null;
	var command = 'communication.sms.send';

	var packet = new Packet(packetId, command, options);
	buildfire._sendPacket(packet, cb);
};

/**
 * Control only. Creates an SMS for send(): checks it and signs it with the app's key. Runs as the app's owner, signed in
 * to the control panel; the app (widget) can't create one. Only the fields in signedFields are signed: changing a signed
 * field makes the send fail with invalidSignature, and a field left out is taken from the send() request as it is.
 * Save the returned SMS as is, then pass it to send() from the widget.
 * @param {Object} options
 * @param {string[]} options.to - recipient numbers, E.164 (+14155552671) or local with defaultCountry, up to 50
 * @param {string} options.text - up to 4 SMS segments (612 characters, or 268 with characters outside GSM-7, e.g. emoji)
 * @param {string} [options.defaultCountry] - ISO code (e.g. "US") for numbers without a "+country code"
 * @param {string[]} [options.signedFields] - the fields to sign, at least one of the fields above; leave one out only when it
 *   must be filled in later (e.g. an automation's {{...}} variable). A listed field left empty is signed as empty, so it can't
 *   be added when sending. Default: all of the fields above.
 */
/**
 * @callback cb
 * @param {Object} error - { code, message }; invalidRecipient (no "to" number), invalidRequest (signedFields isn't a list
 *   of field names or has none of the fields above, or there's no text), invalidContent, contentTooLarge, tooManyRecipients,
 *   appNotFound, serviceError
 * @param {Object} sms - the SMS to save and pass to send(): { type: 'sms', ...the fields, signature: { value, keyVersion, fields, signedOn } }
 */
buildfire.services.communication.sms.create = function (options, cb) {
	var packetId = null;
	var command = 'communication.sms.create';

	var packet = new Packet(packetId, command, options);
	buildfire._sendPacket(packet, cb);
};
