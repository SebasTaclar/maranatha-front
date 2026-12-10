export type TermsSection = {
  title: string
  paragraphs: string[]
  bullets?: string[]
}

export type TermsPageData = {
  intro: string
  sections: TermsSection[]
  outro: string
  contactTitle: string
  contactSubtitle: string
  pickupTitle: string
}

export const termsEs: TermsPageData = {
  intro:
    'Al usar la tienda virtual y los canales de donación de la Fundación Maranatha PHES aceptas las siguientes condiciones generales. Este documento es informativo y podrá actualizarse.',
  sections: [
    {
      title: '1. Uso de la tienda',
      paragraphs: [
        'Los productos ofrecidos en la tienda están disponibles mientras exista inventario y su estado se indica en cada publicación.',
        'Te recomendamos revisar la descripción, precio e imágenes de cada producto antes de realizar tu compra.',
      ],
    },
    {
      title: '2. Compras y pagos',
      paragraphs: [
        'Los precios están expresados en pesos colombianos (COP) y pueden variar sin previo aviso.',
        'Una compra se considera confirmada cuando el pago es aprobado por el medio de pago seleccionado.',
      ],
    },
    {
      title: '3. Envíos y entregas',
      paragraphs: [
        'El costo y tiempo de entrega se informan durante el proceso de compra y pueden variar por novedades de la transportadora.',
      ],
    },
    {
      title: '4. Cambios y garantía',
      paragraphs: [
        'Los cambios y garantías se rigen por la legislación colombiana vigente. Para gestionarlos, escríbenos por nuestros canales oficiales con tu número de pedido y la descripción de la novedad.',
      ],
    },
    {
      title: '5. Donaciones',
      paragraphs: [
        'Las donaciones son aportes voluntarios destinados a la misión social y espiritual de la Fundación y no constituyen una compra.',
        'Una vez aprobada la donación, el aporte se destina íntegramente a nuestros programas.',
      ],
    },
    {
      title: '6. Datos personales',
      paragraphs: [
        'La información que nos proporcionas se utiliza únicamente para procesar tu compra o donación y comunicarnos contigo, conforme a la normativa de protección de datos aplicable.',
      ],
    },
  ],
  outro: 'Fundación Maranatha PHES\nServicio, fe y esperanza.',
  contactTitle: '¿Necesitas ayuda?',
  contactSubtitle:
    'Puedes comunicarte con la Fundación Maranatha PHES a través de nuestros canales oficiales. Estaremos felices de orientarte y acompañarte.',
  pickupTitle: 'Recoger en tienda',
}

export const termsEn: TermsPageData = {
  intro:
    'By using the online store and the donation channels of Fundación Maranatha PHES you accept the following general conditions. This document is informational and may be updated.',
  sections: [
    {
      title: '1. Use of the store',
      paragraphs: [
        'Products offered in the store are available while stock lasts, and their status is shown in each listing.',
        'We recommend reviewing the description, price, and images of each product before purchasing.',
      ],
    },
    {
      title: '2. Purchases and payments',
      paragraphs: [
        'Prices are expressed in Colombian pesos (COP) and may change without prior notice.',
        'A purchase is considered confirmed once the payment is approved by the selected payment method.',
      ],
    },
    {
      title: '3. Shipping and delivery',
      paragraphs: [
        'Shipping cost and delivery time are provided during the checkout process and may vary due to carrier updates.',
      ],
    },
    {
      title: '4. Exchanges and warranty',
      paragraphs: [
        'Exchanges and warranties are governed by current Colombian legislation. To request them, contact us through our official channels with your order number and a description of the issue.',
      ],
    },
    {
      title: '5. Donations',
      paragraphs: [
        'Donations are voluntary contributions destined for the social and spiritual mission of the Foundation and do not constitute a purchase.',
        'Once the donation is approved, the contribution is fully allocated to our programs.',
      ],
    },
    {
      title: '6. Personal data',
      paragraphs: [
        'The information you provide is used only to process your purchase or donation and to communicate with you, in accordance with applicable data protection regulations.',
      ],
    },
  ],
  outro: 'Fundación Maranatha PHES\nService, faith and hope.',
  contactTitle: 'Need help?',
  contactSubtitle:
    'You can contact Fundación Maranatha PHES through our official channels. We will be happy to guide and support you.',
  pickupTitle: 'Store pickup',
}
