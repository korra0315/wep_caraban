export const emailService = {
    sendBookingConfirmation: async (
        guestEmail: string,
        hostEmail: string,
        bookingDetails: {
            caravanTitle: string;
            startDate: Date;
            endDate: Date;
            totalPrice: number;
            guestName: string;
            guestPhone: string;
            hostName: string;
            hostPhone: string;
        }
    ) => {
        console.log('---------------------------------------------------');
        console.log('📧 [MOCK EMAIL SERVICE] Sending Booking Confirmation');
        console.log('---------------------------------------------------');

        // Email to Guest
        console.log(`To: Guest <${guestEmail}>`);
        console.log(`Subject: 예약이 확정되었습니다! - ${bookingDetails.caravanTitle}`);
        console.log(`Body:`);
        console.log(`안녕하세요 ${bookingDetails.guestName}님,`);
        console.log(`예약이 확정되었습니다.`);
        console.log(`- 숙소: ${bookingDetails.caravanTitle}`);
        console.log(`- 일정: ${bookingDetails.startDate.toISOString().split('T')[0]} ~ ${bookingDetails.endDate.toISOString().split('T')[0]}`);
        console.log(`- 호스트 연락처: ${bookingDetails.hostName} (${bookingDetails.hostPhone})`);
        console.log('---------------------------------------------------');

        // Email to Host
        console.log(`To: Host <${hostEmail}>`);
        console.log(`Subject: 새로운 예약이 있습니다! - ${bookingDetails.caravanTitle}`);
        console.log(`Body:`);
        console.log(`안녕하세요 ${bookingDetails.hostName}님,`);
        console.log(`새로운 예약이 확정되었습니다.`);
        console.log(`- 게스트: ${bookingDetails.guestName} (${bookingDetails.guestPhone})`);
        console.log(`- 일정: ${bookingDetails.startDate.toISOString().split('T')[0]} ~ ${bookingDetails.endDate.toISOString().split('T')[0]}`);
        console.log('---------------------------------------------------');
    }
};
