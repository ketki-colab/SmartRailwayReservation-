package service;

import db.DBConnection;

import java.sql.*;
import java.util.Scanner;
import service.PaymentService;

public class BookingService {

    Scanner sc = new Scanner(System.in);

    PaymentService paymentService =
        new PaymentService();

       
        //con = DBConnection.getConnection();
    public void bookTicket()
    {
          Connection con = null;


        try {

            con = DBConnection.getConnection();

            System.out.println(con.isClosed());
            //con.setAutoCommit(false);

            System.out.print("Enter User ID : ");
            int userId = sc.nextInt();

            System.out.print("Enter Train ID : ");
            int trainId = sc.nextInt();

           
            String checkQuery =
                    "SELECT available_seats FROM trains WHERE train_id=?";

                System.out.println(con.isClosed());
            PreparedStatement ps1 =
                    con.prepareStatement(checkQuery);

            ps1.setInt(1, trainId);

            ResultSet rs =
                    ps1.executeQuery();

            if(rs.next())
            {
                int seats =
                        rs.getInt("available_seats");

                if(seats > 0)
                {
                    String bookingQuery =
                          "INSERT INTO bookings(user_id,train_id,status,pnr) VALUES(?,?,?,?)";

                
                        String pnr =generatePNR();
                    PreparedStatement ps2 =
                            con.prepareStatement(
                                    bookingQuery,
                                    Statement.RETURN_GENERATED_KEYS
                            );

                    ps2.setInt(1,userId);
                    ps2.setInt(2,trainId);
                    ps2.setString(3,"CONFIRMED");

                    ps2.executeUpdate();

                    ResultSet generatedKeys =
                            ps2.getGeneratedKeys();

                    int bookingId = 0;

                  

                    if(generatedKeys.next())
                    {
                        bookingId =
                                generatedKeys.getInt(1);
                    }
                    paymentService.makePayment(
                        bookingId,
                        500.0
                );

                    System.out.print("Passenger Name : ");
                    sc.nextLine();
                    String name = sc.nextLine();

                    System.out.print("Age : ");
                    int age = sc.nextInt();

                    System.out.print("Gender : ");
                    String gender = sc.next();

                    String passengerQuery =
                            "INSERT INTO passengers(booking_id,name,age,gender) VALUES(?,?,?,?)";

                    PreparedStatement ps3 =
                            con.prepareStatement(passengerQuery);

                    ps3.setInt(1,bookingId);
                    ps3.setString(2,name);
                    ps3.setInt(3,age);
                    ps3.setString(4,gender);

                    ps3.executeUpdate();

                    String updateSeatQuery =
                            "UPDATE trains SET available_seats=available_seats-1 WHERE train_id=?";

                    PreparedStatement ps4 =
                            con.prepareStatement(updateSeatQuery);

                    ps4.setInt(1,trainId);

                    ps4.executeUpdate();
                    //con.commit();

                    System.out.println(
        "Ticket Booked Successfully!");

                System.out.println(
                        "PNR Number : "+ pnr);
                }
        

                else
                {
                        int racCount =
                        getCurrentRACCount(trainId);

                        if(racCount < 2)
                        {
                                addToRAC(
                                userId,
                                trainId
                                );
                         }
                        else
                        {
                                String pnr = generatePNR();
                                String bookingQuery =
                                        "INSERT INTO bookings(user_id,train_id,status,pnr) VALUES(?,?,?,?)";

                                

                                PreparedStatement ps2 =
                                        con.prepareStatement(
                                                bookingQuery,
                                                Statement.RETURN_GENERATED_KEYS
                                        );

                                ps2.setInt(1,userId);
                                ps2.setInt(2,trainId);
                                ps2.setString(3,"WAITLIST");
                                ps2.setString(4,pnr);
                                

                                

                                ps2.executeUpdate();

                                ResultSet generatedKeys =
                                        ps2.getGeneratedKeys();

                                int bookingId = 0;

                                if(generatedKeys.next())
                                {
                                bookingId =
                                        generatedKeys.getInt(1);
                                }

                                int position =
                                        getNextWaitlistPosition(
                                                trainId
                                        );

                                String waitlistQuery =
                                        "INSERT INTO waitlist(booking_id,train_id,position_no) VALUES(?,?,?)";

                                PreparedStatement ps3 =
                                        con.prepareStatement(waitlistQuery);

                                ps3.setInt(1,bookingId);
                                ps3.setInt(2,trainId);
                                ps3.setInt(3,position);

                                ps3.executeUpdate();

                                System.out.println(
                                        "Added To Waitlist : WL-"
                                        + position
                                );

                                System.out.println("PNR Number : "+ pnr);

                        }
                }
                con.close();
         } 

        }//try end


           

        catch(Exception e)
        {
          
            /*try
            {
                con.rollback();
            }
            catch(Exception ex)
            {
                System.out.println(ex.getMessage());
            }*/

            e.printStackTrace();
          
        }

        finally
        {
                try
                {
                        if(con != null)
                        con.close();
                }
                catch(Exception e)
                {
                        e.printStackTrace();
                }
        }
         
    }

    public void viewBookings() 
    {

        try {

            System.out.print("Enter User ID : ");

            int userId = sc.nextInt();

            Connection con =
                    DBConnection.getConnection();

            String query = "SELECT b.booking_id, t.train_name, b.status, b.booking_date " +
            "FROM bookings b " +
            "JOIN trains t ON b.train_id = t.train_id " +
            "WHERE b.user_id=?";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setInt(1,userId);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                        rs.getInt("booking_id")
                                +" | "
                                +rs.getString("train_name")
                                +" | "
                                +rs.getString("status")
                                +" | "
                                +rs.getTimestamp("booking_date")
                );
            }

            con.close();

        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

    public void cancelTicket() {

    try {

        System.out.print(
                "Enter Booking ID : "
        );

        int bookingId =
                sc.nextInt();

        Connection con =
                DBConnection.getConnection();

        String statusQuery =
        "SELECT status FROM bookings WHERE booking_id=?";

        PreparedStatement checkStmt =
                con.prepareStatement(statusQuery);

        checkStmt.setInt(1, bookingId);

        ResultSet checkRs =
                checkStmt.executeQuery();

        if(checkRs.next())
        {
        String status =
                checkRs.getString("status");

        if(status.equalsIgnoreCase("CANCELLED"))
        {
                System.out.println(
                        "Ticket already cancelled!"
                );

                con.close();
                return;
        }
        }
        else
        {
        System.out.println(
                "Invalid Booking ID!"
        );

        con.close();
        return;
        }

        String trainQuery = "SELECT train_id FROM bookings WHERE booking_id=?";
        PreparedStatement ps1 =
                con.prepareStatement(trainQuery);

        ps1.setInt(1,bookingId);

        ResultSet rs =
                ps1.executeQuery();

        int trainId = 0;

        if(rs.next())
        {
            trainId =
                    rs.getInt("train_id");
        }

        String cancelQuery =
            "UPDATE bookings SET status='CANCELLED' WHERE booking_id=?";

        PreparedStatement ps2 =
                con.prepareStatement(cancelQuery);

        ps2.setInt(1,bookingId);

        ps2.executeUpdate();

        String seatQuery = "UPDATE trains SET available_seats = available_seats + 1 WHERE train_id=?";

        PreparedStatement ps3 =
                con.prepareStatement(seatQuery);

        ps3.setInt(1,trainId);

        ps3.executeUpdate();
        
        promoteRAC(trainId);

        System.out.println(
                "Ticket Cancelled Successfully!"
        );

         String refundQuery =
            "UPDATE payments SET payment_status='REFUNDED' WHERE booking_id=?";

        PreparedStatement ps4 =
                con.prepareStatement(refundQuery);

        ps4.setInt(1,bookingId);

        ps4.executeUpdate();

        con.close();

    }

    catch(Exception e)
    {
        System.out.println(e.getMessage());
    } 

    }

    public void checkPNRStatus()
{
    try
    {
        System.out.print(
                "Enter PNR Number : "
        );

        String pnr =
                sc.next();

        Connection con =
                DBConnection.getConnection();

        String query =
        "SELECT pnr,status,booking_date FROM bookings WHERE pnr=?";

        PreparedStatement ps =
                con.prepareStatement(query);

        ps.setString(1,pnr);

        ResultSet rs =
                ps.executeQuery();

        if(rs.next())
        {
            System.out.println(
                    "PNR : "
                    + rs.getString("pnr")
            );

            System.out.println(
                    "Status : "
                    + rs.getString("status")
            );

            System.out.println(
                    "Booking Date : "
                    + rs.getTimestamp("booking_date")
            );
        }
        else
        {
            System.out.println(
                    "Invalid PNR!"
            );
        }

        con.close();
    }
    catch(Exception e)
    {
        System.out.println(e.getMessage());
    }
}

    private int getNextWaitlistPosition(
                int trainId)
    {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                        "SELECT MAX(position_no) maxPos FROM waitlist WHERE train_id=?";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ps.setInt(1,trainId);

                ResultSet rs =
                        ps.executeQuery();

                if(rs.next())
                {
                    return rs.getInt("maxPos") + 1;
                }
            }
            catch(Exception e)
            {
                System.out.println(e.getMessage());
            }

            return 1;
    }

    public void viewWaitlist()
    {
        try
        {
            System.out.print(
                    "Enter Train ID : "
            );

            int trainId =
                    sc.nextInt();

            Connection con =
                    DBConnection.getConnection();

            String query =
                    "SELECT * FROM waitlist WHERE train_id=? ORDER BY position_no";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setInt(1,trainId);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                        "WL-"
                        + rs.getInt("position_no")
                        + " Booking ID : "
                        + rs.getInt("booking_id")
                );
            }

            con.close();
        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

    private void promoteWaitlist(
        int trainId)
    {
        try
        {
            Connection con = DBConnection.getConnection();

            String query =
                    "SELECT * FROM waitlist WHERE train_id=? ORDER BY position_no LIMIT 1";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setInt(1,trainId);

            ResultSet rs =
                    ps.executeQuery();

            if(rs.next())
            {
                int bookingId =
                        rs.getInt("booking_id");

                int waitlistId =
                        rs.getInt("waitlist_id");

                String updateBooking =
                        "UPDATE bookings SET status='CONFIRMED' WHERE booking_id=?";

                PreparedStatement ps2 =
                        con.prepareStatement(updateBooking);

                ps2.setInt(1,bookingId);

                ps2.executeUpdate();

                String deleteWaitlist =
                        "DELETE FROM waitlist WHERE waitlist_id=?";

                PreparedStatement ps3 =
                        con.prepareStatement(deleteWaitlist);

                ps3.setInt(1,waitlistId);

                ps3.executeUpdate();

                con.commit();

                System.out.println(
                        "Waitlist Promoted!"
                );
            }

            con.close();
        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

        private int getCurrentRACCount(int trainId)
        {
                try
                {
                        Connection con =
                                DBConnection.getConnection();

                        String query =
                                "SELECT COUNT(*) cnt FROM rac WHERE train_id=?";

                        PreparedStatement ps =
                                con.prepareStatement(query);

                        ps.setInt(1,trainId);

                        ResultSet rs =
                                ps.executeQuery();

                        if(rs.next())
                        {
                        return rs.getInt("cnt");
                        }

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }

                return 0;
        }

        private void addToRAC(
        int userId,
        int trainId)
        {
                try
                {
                        Connection con =
                                DBConnection.getConnection();

                        String bookingQuery =
                                
                        
                        "INSERT INTO bookings(user_id,train_id,status,pnr) VALUES(?,?,?,?)";

                        String pnr = generatePNR();

                        PreparedStatement ps =
                                con.prepareStatement(
                                        bookingQuery,
                                        Statement.RETURN_GENERATED_KEYS
                                );

                        ps.setInt(1,userId);
                        ps.setInt(2,trainId);
                        ps.setString(3,"RAC");
                        ps.setString(4,pnr);

                        ps.executeUpdate();

                        ResultSet rs =
                                ps.getGeneratedKeys();

                        int bookingId = 0;

                        if(rs.next())
                        {
                        bookingId =
                                rs.getInt(1);
                        }

                        int position =
                                getCurrentRACCount(trainId)+1;

                        String racQuery =
                                "INSERT INTO rac(booking_id,train_id,rac_position) VALUES(?,?,?)";

                        PreparedStatement ps2 =
                                con.prepareStatement(racQuery);

                        ps2.setInt(1,bookingId);
                        ps2.setInt(2,trainId);
                        ps2.setInt(3,position);

                        ps2.executeUpdate();

                        System.out.println(
                                "Added To RAC : RAC-" + position
                        );
                        System.out.println( "PNR Number : " + pnr);

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }
        }

        private void promoteRAC(int trainId)
        {
                try
                {
                        Connection con =
                                DBConnection.getConnection();

                        String query =
                                "SELECT * FROM rac WHERE train_id=? ORDER BY rac_position LIMIT 1";

                        PreparedStatement ps =
                                con.prepareStatement(query);

                        ps.setInt(1,trainId);

                        ResultSet rs =
                                ps.executeQuery();

                        if(rs.next())
                        {
                        int bookingId =
                                rs.getInt("booking_id");

                        int racId =
                                rs.getInt("rac_id");

                        PreparedStatement ps2 =
                                con.prepareStatement(
                                        "UPDATE bookings SET status='CONFIRMED' WHERE booking_id=?"
                                );

                        ps2.setInt(1,bookingId);

                        ps2.executeUpdate();

                        PreparedStatement ps3 =
                                con.prepareStatement(
                                        "DELETE FROM rac WHERE rac_id=?"
                                );

                        ps3.setInt(1,racId);

                        ps3.executeUpdate();

                        shiftRACPositions(trainId);

                        moveWaitlistToRAC(trainId);

                        System.out.println(
                                "RAC Promoted!"
                        );
                        }

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }
        }

        private void shiftRACPositions(int trainId)
        {
                try
                {
                        Connection con =
                                DBConnection.getConnection();

                        String query =
                                "SELECT * FROM rac WHERE train_id=? ORDER BY rac_position";

                        PreparedStatement ps =
                                con.prepareStatement(query);

                        ps.setInt(1,trainId);

                        ResultSet rs =
                                ps.executeQuery();

                        int pos = 1;

                        while(rs.next())
                        {
                        int racId =
                                rs.getInt("rac_id");

                        PreparedStatement update =
                                con.prepareStatement(
                                        "UPDATE rac SET rac_position=? WHERE rac_id=?"
                                );

                        update.setInt(1,pos++);
                        update.setInt(2,racId);

                        update.executeUpdate();
                        }

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }
        }

        private void moveWaitlistToRAC(int trainId)
        {
                try
                {
                        Connection con =
                                DBConnection.getConnection();

                        String query =
                                "SELECT * FROM waitlist WHERE train_id=? ORDER BY position_no LIMIT 1";

                        PreparedStatement ps =
                                con.prepareStatement(query);

                        ps.setInt(1,trainId);

                        ResultSet rs =
                                ps.executeQuery();

                        if(rs.next())
                        {
                        int bookingId =
                                rs.getInt("booking_id");

                        int waitlistId =
                                rs.getInt("waitlist_id");

                        int waitlistPosition =
                                rs.getInt("position_no");

                        int racPos =
                                getCurrentRACCount(trainId)+1;

                        PreparedStatement ps2 =
                                con.prepareStatement(
                                        "UPDATE bookings SET status='RAC' WHERE booking_id=?"
                                );

                        ps2.setInt(1,bookingId);

                        ps2.executeUpdate();
                        String historyQuery =
                        "INSERT INTO waitlist_history(train_id,waitlist_position,got_confirmed) VALUES(?,?,?)";

                        PreparedStatement history =
                                con.prepareStatement(historyQuery);

                        history.setInt(1,trainId);
                        history.setInt(2,waitlistPosition);
                        history.setBoolean(3,true);

                        history.executeUpdate();

                        PreparedStatement ps3 =
                                con.prepareStatement(
                                        "INSERT INTO rac(booking_id,train_id,rac_position) VALUES(?,?,?)"
                                );

                        ps3.setInt(1,bookingId);
                        ps3.setInt(2,trainId);
                        ps3.setInt(3,racPos);

                        ps3.executeUpdate();

                        PreparedStatement ps4 =
                                con.prepareStatement(
                                        "DELETE FROM waitlist WHERE waitlist_id=?"
                                );

                        ps4.setInt(1,waitlistId);

                        ps4.executeUpdate();

                        System.out.println(
                                "Waitlist moved to RAC!"
                        );
                        }

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }
        }
        
        private String generatePNR()
{
    long currentTime =
            System.currentTimeMillis();

    return "PNR" + currentTime;
}
}
