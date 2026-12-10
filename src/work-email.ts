import { Logger } from '@nestjs/common';
import { isEmail, registerDecorator, ValidationArguments } from 'class-validator';
import { Resolver } from 'dns/promises';

/**
 * Email check for the website forms:
 *   1. the address is written correctly
 *   2. it is not a temporary address, and (unless allowPersonal) not a personal one such as Gmail
 *   3. its domain has mail (MX) records, so it can receive email
 * It cannot tell whether one particular mailbox exists; only sending an email to it can.
 */

/** Personal mail services. Add a domain here to block it. */
const PERSONAL = new Set([
  'gmail.com', 'googlemail.com', 'ymail.com', 'rocketmail.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com',
  'aol.com', 'aim.com', 'proton.me', 'protonmail.com', 'protonmail.ch', 'pm.me', 'zoho.com', 'zohomail.com', 'zohomail.in',
  'rediffmail.com', 'rediff.com', 'sify.com', 'indiatimes.com', 'mail.com', 'email.com', 'gmx.com', 'gmx.net', 'gmx.de',
  'yandex.com', 'yandex.ru', 'mail.ru', 'inbox.ru', 'list.ru', 'bk.ru', 'qq.com', '163.com', '126.com', 'sina.com',
  'naver.com', 'daum.net', 'web.de', 't-online.de', 'orange.fr', 'wanadoo.fr', 'free.fr', 'libero.it', 'btinternet.com',
  'comcast.net', 'verizon.net', 'att.net', 'sbcglobal.net', 'tutanota.com', 'tutamail.com', 'tuta.io', 'fastmail.com', 'hey.com', 'hushmail.com',
]);
/** Services with one domain per country: yahoo.co.in, hotmail.co.uk, outlook.in, live.com.au ... */
const PERSONAL_BY_COUNTRY = /^(yahoo|hotmail|outlook|live)\.(com|[a-z]{2}|com?\.[a-z]{2})$/;

/** Temporary, throw-away mail services. Never accepted. */
const TEMPORARY = new Set([
  'mailinator.com', 'guerrillamail.com', 'sharklasers.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org', 'tempail.com',
  'yopmail.com', 'trashmail.com', 'getnada.com', 'maildrop.cc', 'throwawaymail.com', 'dispostable.com', 'fakeinbox.com',
  'mintemail.com', 'emailondeck.com', 'mohmal.com', 'moakt.com', 'mailnesia.com',
]);

const log = new Logger('Email');
const resolver = new Resolver({ timeout: 3000, tries: 2 });

async function canReceiveMail(domain: string) {
  try {
    const records = await resolver.resolveMx(domain);
    // an empty record ("null MX") means the domain refuses all email
    return records.some((r) => r.exchange && r.exchange !== '.');
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === 'ENOTFOUND' || code === 'ENODATA') return false;
    // our own lookup failed (DNS slow or down): don't turn away a real customer
    log.warn(`Could not check mail records for ${domain} (${code}), accepted`);
    return true;
  }
}

/** What is wrong with the address, in words for the visitor. null = it is fine. */
export async function emailProblem(value: unknown, allowPersonal = false): Promise<string | null> {
  if (typeof value !== 'string' || !isEmail(value)) return 'Please enter a valid email address.';
  const domain = value.slice(value.lastIndexOf('@') + 1).toLowerCase();
  if (TEMPORARY.has(domain)) return 'Temporary email addresses are not accepted. Please use your regular email.';
  if (!allowPersonal && (PERSONAL.has(domain) || PERSONAL_BY_COUNTRY.test(domain))) {
    return 'Please use your company email address. Personal email such as Gmail, Yahoo or Outlook is not accepted.';
  }
  if (!(await canReceiveMail(domain))) return `Please check your email address: "${domain}" cannot receive email.`;
  return null;
}

/** DTO decorator, used in place of @IsEmail(). */
export function IsWorkEmail(options: { allowPersonal?: boolean } = {}) {
  const problems = new WeakMap<object, string>();
  return (target: object, propertyName: string) => {
    registerDecorator({
      name: 'isWorkEmail',
      target: target.constructor,
      propertyName,
      async: true,
      validator: {
        async validate(value: unknown, args: ValidationArguments) {
          const problem = await emailProblem(value, options.allowPersonal);
          if (problem) problems.set(args.object, problem);
          return !problem;
        },
        defaultMessage: (args?: ValidationArguments) => (args && problems.get(args.object)) || 'Please enter a valid email address.',
      },
    });
  };
}
