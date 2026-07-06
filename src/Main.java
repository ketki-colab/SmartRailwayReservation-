import service.TrainService;
import service.UserService;
import service.AdminService;
import service.BookingService;
import service.PaymentService;
import service.ReportService;

import java.util.Scanner;

public class Main {

    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        UserService userService =
                new UserService();

        TrainService trainService =
        new TrainService();

        BookingService bookingService =
        new BookingService();

        PaymentService paymentService =
        new PaymentService();

        ReportService reportService =
        new ReportService();

        AdminService adminService =
        new AdminService();

        while(true)
        {
            System.out.println("\n==================================");
            System.out.println(" SMART RAILWAY RESERVATION SYSTEM ");
            System.out.println("==================================");

            System.out.println("1. Register");
            System.out.println("2. Login");
            System.out.println("3. Add Train");
            System.out.println("4. View All Trains");
            System.out.println("5. Search Train");
            System.out.println("6. Book Ticket");
            System.out.println("7. View My Bookings");
            System.out.println("8. Cancel Ticket");
            System.out.println("9. Total Revenue");
            System.out.println("10. Total Bookings");
            System.out.println("11. Most Booked Train");
            System.out.println("12. Occupancy Report");
            System.out.println("13. View WaitList");

            System.out.println("14. Waitlist Prediction");
            System.out.println("15. Train Wise Revenue");
            System.out.println("16. Train Wise Booking Count");
            System.out.println("17. Top 3 Popular Trains");
            System.out.println("18. Passenger Manifest");
            System.out.println("19. Booking Status Summary");
            System.out.println("20. Check PNR Status");
            System.out.println("21. Exit");


            int choice = sc.nextInt();
            sc.nextLine();

            switch(choice)
            {
                case 1:

                    userService.registerUser();
                    break;

                case 2:

                    userService.loginUser();
                    break;

                case 3:
                    trainService.addTrain();
                    break;

                case 4:
                    trainService.viewAllTrains();
                    break;

                case 5:
                    trainService.searchTrain();
                    break;

                case 6:

                    bookingService.bookTicket();
                    break;

                case 7:

                    bookingService.viewBookings();
                    break;

                case 8:

                    bookingService.cancelTicket();
                    break;

                case 9:
                    reportService.totalRevenue();
                    break;

                case 10:
                    reportService.totalBookings();
                    break;

                case 11:
                    reportService.mostBookedTrain();
                    break;

                case 12:
                    reportService.occupancyRate();
                    break;

                case 13:

                    bookingService.viewWaitlist();
                    break;

                case 14:

                    reportService.waitlistPrediction();
                    break;

                case 15:
                    adminService.trainRevenue();
                    break;

                case 16:
                    adminService.trainBookingCount();
                    break;

                case 17:
                    adminService.topTrains();
                    break;

                case 18:
                    adminService.passengerManifest();
                    break;

                case 19:
                    adminService.bookingSummary();
                    break;

                case 20:

                    bookingService.checkPNRStatus();
                    break;

                case 21:

                    System.exit(0);
                    break;

                            
                            }
        }
    }
}