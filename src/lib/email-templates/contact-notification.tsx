import React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface ContactNotificationProps {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const ContactNotification = ({ name, email, phone, message }: ContactNotificationProps) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>Nouveau message reçu depuis le formulaire de contact.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>Nouveau message du site</Heading>
        <Text style={paragraph}>Un visiteur vient d’envoyer un message depuis la page Contact.</Text>
        <Section style={details}>
          <Text style={label}>Nom</Text>
          <Text style={value}>{name || "Non renseigné"}</Text>
          <Text style={label}>E-mail</Text>
          <Text style={value}>{email || "Non renseigné"}</Text>
          {phone ? (
            <>
              <Text style={label}>Téléphone</Text>
              <Text style={value}>{phone}</Text>
            </>
          ) : null}
        </Section>
        <Hr style={divider} />
        <Text style={label}>Message</Text>
        <Text style={messageStyle}>{message || "Aucun message"}</Text>
      </Container>
    </Body>
  </Html>
);

export const template = {
  component: ContactNotification,
  subject: "Nouveau message du site Frédéric Barbey",
  displayName: "Notification du formulaire de contact",
  previewData: {
    name: "Marie Exemple",
    email: "marie@example.com",
    phone: "06 00 00 00 00",
    message: "Bonjour, je souhaite avoir un renseignement.",
  },
  to: "contact@fredericbarbey.com",
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Georgia, serif",
  color: "#1B1201",
  padding: "32px 0",
};

const container = {
  maxWidth: "600px",
  margin: "0 auto",
  padding: "32px 28px",
  border: "1px solid #e7e2ed",
  borderRadius: "8px",
};

const heading = {
  color: "#372F63",
  fontSize: "28px",
  lineHeight: "1.3",
  margin: "0 0 20px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 24px",
};

const details = {
  padding: "16px 20px",
  backgroundColor: "#f7f5fa",
  borderRadius: "6px",
};

const label = {
  color: "#372F63",
  fontSize: "13px",
  fontWeight: "bold",
  margin: "12px 0 4px",
};

const value = {
  fontSize: "16px",
  lineHeight: "1.5",
  margin: "0 0 8px",
};

const divider = {
  borderColor: "#dcd6e5",
  margin: "24px 0",
};

const messageStyle = {
  fontSize: "16px",
  lineHeight: "1.7",
  whiteSpace: "pre-wrap",
  margin: "8px 0 0",
};
