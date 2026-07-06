package service;

import db.DBConnection;

import java.sql.*;
import java.util.Scanner;

public class ReportService {

         public void totalRevenue()
        {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                        "SELECT SUM(amount) AS revenue FROM payments WHERE payment_status='SUCCESS'";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ResultSet rs =
                        ps.executeQuery();

                if(rs.next())
                {
                    System.out.println(
                            "Total Revenue : ₹"
                            + rs.getDouble("revenue")
                    );
                }

                con.close();
            }
            catch(Exception e)
            {
                System.out.println(e.getMessage());
            }
        }

        public void totalBookings()
        {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                        "SELECT COUNT(*) AS total FROM bookings";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ResultSet rs =
                        ps.executeQuery();

                if(rs.next())
                {
                    System.out.println(
                            "Total Bookings : "
                            + rs.getInt("total")
                    );
                }

                con.close();
            }
            catch(Exception e)
            {
                System.out.println(e.getMessage());
            }
        }

        public void mostBookedTrain()
        {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                     
                        "SELECT train_name, " +
                        "((total_seats-available_seats)*100.0/total_seats) AS occupancy " +
                        "FROM trains";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ResultSet rs =
                        ps.executeQuery();

                if(rs.next())
                {
                    System.out.println(
                            "Most Booked Train : "
                            + rs.getString("train_name")
                    );
                }

                con.close();
            }
            catch(Exception e)
            {
                System.out.println(e.getMessage());
            }
        }

        public void occupancyRate()
        {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                        "SELECT train_name, " +
                        "((total_seats-available_seats)*100.0/total_seats) AS occupancy " +
                        "FROM trains";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ResultSet rs =
                        ps.executeQuery();

                while(rs.next())
                {
                    System.out.println(
                            rs.getString("train_name")
                            + " : "
                            + rs.getDouble("occupancy")
                            + "%"
                    );
                }

                con.close();
            }
            catch(Exception e)
            {
                System.out.println(e.getMessage());
            }
        }

        public void waitlistPrediction()
        {
                try
                {
                        Scanner sc =
                                new Scanner(System.in);

                        System.out.print(
                                "Enter Waitlist Position : "
                        );

                        int pos =
                                sc.nextInt();

                        Connection con =
                                DBConnection.getConnection();

                        String query =
                        "SELECT ROUND(100.0 * SUM(CASE WHEN got_confirmed=true THEN 1 ELSE 0 END)/COUNT(*),2) chance FROM waitlist_history WHERE waitlist_position=?";

                        PreparedStatement ps =
                                con.prepareStatement(query);

                        ps.setInt(1,pos);

                        ResultSet rs =
                                ps.executeQuery();

                        if(rs.next())
                        {
                        System.out.println(
                                "Confirmation Chance : "
                                + rs.getDouble("chance")
                                + "%"
                        );
                        }

                        con.close();
                }
                catch(Exception e)
                {
                        System.out.println(e.getMessage());
                }
        }
}
