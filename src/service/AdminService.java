package service;

import db.DBConnection;

import java.sql.*;
import java.util.Scanner;

public class AdminService {

    Scanner sc = new Scanner(System.in);

    public void trainRevenue()
    {
            try
            {
                Connection con =
                        DBConnection.getConnection();

                String query =
                "SELECT t.train_name, SUM(p.amount) revenue " +
                "FROM trains t " +
                "JOIN bookings b ON t.train_id=b.train_id " +
                "JOIN payments p ON b.booking_id=p.booking_id " +
                "GROUP BY t.train_name";

                PreparedStatement ps =
                        con.prepareStatement(query);

                ResultSet rs =
                        ps.executeQuery();

                while(rs.next())
                {
                    System.out.println(
                        rs.getString("train_name")
                        + " | Revenue ₹"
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

    public void trainBookingCount()
    {
        try
        {
            Connection con =
                    DBConnection.getConnection();

            String query =
            "SELECT t.train_name, COUNT(*) total " +
            "FROM bookings b " +
            "JOIN trains t ON b.train_id=t.train_id " +
            "GROUP BY t.train_name";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                    rs.getString("train_name")
                    + " | Bookings = "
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

    public void topTrains()
    {
        try
        {
            Connection con =
                    DBConnection.getConnection();

            String query =
            "SELECT t.train_name, COUNT(*) total " +
            "FROM bookings b " +
            "JOIN trains t ON b.train_id=t.train_id " +
            "GROUP BY t.train_name " +
            "ORDER BY total DESC LIMIT 3";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ResultSet rs =
                    ps.executeQuery();

            System.out.println(
                    "Top Trains"
            );

            while(rs.next())
            {
                System.out.println(
                    rs.getString("train_name")
                    + " -> "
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

    public void passengerManifest()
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
            "SELECT p.name,p.age,p.gender " +
            "FROM passengers p " +
            "JOIN bookings b ON p.booking_id=b.booking_id " +
            "WHERE b.train_id=?";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ps.setInt(1,trainId);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                    rs.getString("name")
                    + " | "
                    + rs.getInt("age")
                    + " | "
                    + rs.getString("gender")
                );
            }

            con.close();
        }
        catch(Exception e)
        {
            System.out.println(e.getMessage());
        }
    }

    public void bookingSummary()
    {
        try
        {
            Connection con =
                    DBConnection.getConnection();

            String query =
            "SELECT status, COUNT(*) total " +
            "FROM bookings " +
            "GROUP BY status";

            PreparedStatement ps =
                    con.prepareStatement(query);

            ResultSet rs =
                    ps.executeQuery();

            while(rs.next())
            {
                System.out.println(
                    rs.getString("status")
                    + " : "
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

}
